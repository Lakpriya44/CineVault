# CineVault – AWS Continuous Deployment

Jenkins job `cinevault-cd` runs [`Jenkinsfile.cd`](../Jenkinsfile.cd):

1. **Checkout** the commit CI passed (`SOURCE_COMMIT`).
2. **Build images** (cached layers from CI) and **push to Docker Hub** as `<namespace>/cinevault-{backend,frontend}:<IMAGE_TAG>` and `:latest`.
3. **Terraform** (`deploy/terraform`) creates, in the account's default VPC: a key pair, a security group (22 from the NCC IP, 80 public), an Ubuntu 24.04 `t3.micro` EC2 instance and an Elastic IP.
4. **Ansible** (`deploy/ansible/playbook.yml`) adds 2 GB swap, installs Docker + Compose plugin, writes `/opt/cinevault/.env`, pulls the images and starts `deploy/compose.prod.yaml`.
5. **Smoke test** (`deploy/scripts/smoke-test.sh`) checks the public URL: frontend, `/api/health`, register, login and `/api/films` (a real MongoDB write and read).

`ACTION=destroy` deletes every AWS resource. Terraform state is kept in `~/.cinevault-tfstate/` of the user that runs Jenkins, outside the workspace.

## What runs where

| Who | Where | Task |
|---|---|---|
| Anyone | Own laptop (WSL/Ubuntu) | Edit and `terraform validate` / `ansible-playbook --syntax-check` the files in `deploy/` |
| NCC user | NCC machine | Jenkins credentials (one-time), run `cinevault-cd` |

## One-time setup on the NCC machine (Ubuntu)

Run shell steps as the user that runs Jenkins builds (`ps -o user= -C java`; if it is `jenkins`, use `sudo -iu jenkins`).

### 1. AWS access key

Create an IAM user (or use an existing one) with the `AmazonEC2FullAccess` and `AmazonSSMReadOnlyAccess` policies, then create an access key for it. Check it on NCC:

```bash
aws --version
AWS_ACCESS_KEY_ID=AKIA... AWS_SECRET_ACCESS_KEY=... aws sts get-caller-identity
aws ec2 describe-vpcs --filters Name=isDefault,Values=true --region ap-south-1 --query 'Vpcs[].VpcId'
```

The last command must print a VPC ID (Terraform uses the default VPC).

### 2. SSH key for the server

```bash
ssh-keygen -t ed25519 -f ~/.ssh/cinevault_aws -N "" -C cinevault-jenkins
cat ~/.ssh/cinevault_aws              # private key, paste into Jenkins, never commit it
```

### 3. Jenkins credentials

*Manage Jenkins → Credentials → System → Global → Add Credentials*:

| ID | Kind | Value |
|---|---|---|
| `aws-credentials` | Username with password | Username = AWS access key ID, Password = secret access key |
| `dockerhub-creds` | Username with password | Docker Hub username + access token (Read & Write) |
| `cinevault-ssh` | SSH Username with private key | Username `ubuntu`, private key = contents of `~/.ssh/cinevault_aws` |
| `cinevault-jwt-secret` | Secret text | Output of `openssl rand -hex 48` |

If credentials already exist under other IDs, change the IDs at the top of `Jenkinsfile.cd` instead.

The Docker Hub repositories `cinevault-backend` and `cinevault-frontend` must be **public** (the server pulls without logging in).

### 4. Jenkins job

`cinevault-cd` → *Configure* → *Pipeline*: **Pipeline script from SCM**, Git, `https://github.com/Lakpriya44/CineVault.git`, branch `*/main`, Script Path **`Jenkinsfile.cd`**.

Plugins needed (normally installed): Pipeline, Git, Credentials Binding, SSH Credentials, Timestamper.

### 5. CI → CD trigger (CI owner)

```groovy
build job: 'cinevault-cd', wait: false, parameters: [
    string(name: 'IMAGE_TAG', value: "<tag CI used>"),
    string(name: 'SOURCE_COMMIT', value: env.GIT_COMMIT)
]
```

`wait: false` keeps a CD failure from failing CI.

## Running and checking each stage

*Build with Parameters* (the first run uses the defaults and adds the parameters to the job).

| Stage | What to check |
|---|---|
| Check tools | `get-caller-identity` table shows the account |
| Push to Docker Hub | Tags appear on hub.docker.com |
| Terraform | Log ends with `public_ip`, `app_url`; instance visible in EC2 console |
| Ansible | `PLAY RECAP ... failed=0` and `docker compose ps` shows 3 containers |
| Verify public URL | `SMOKE TEST PASSED`; open the URL in the build description |

SSH for debugging:

```bash
ssh -i ~/.ssh/cinevault_aws ubuntu@<public_ip>
sudo docker compose -f /opt/cinevault/compose.yaml ps
sudo docker compose -f /opt/cinevault/compose.yaml logs --tail 50 backend
```

## Cost control

- `t3.micro` and a 20 GB gp3 disk are within the AWS free tier. If MongoDB is too slow on 1 GiB, set `INSTANCE_TYPE=t3.small` (check it's covered by the account's free plan first).
- An Elastic IP is billed while it exists, so destroy after the demonstration.
- Pause between sessions: `aws ec2 stop-instances --instance-ids <id>`; resume with `start-instances` (the Elastic IP stays the same).
- After the final demonstration: run the job with `ACTION=destroy`.
- `DESTROY_ON_FAILURE=true` removes the resources automatically when a deployment fails.
