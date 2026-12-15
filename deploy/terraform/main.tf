# Uses the account's default VPC and one of its public subnets.

data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}

data "aws_ec2_instance_type_offerings" "available" {
  filter {
    name   = "instance-type"
    values = [var.instance_type]
  }
  location_type = "availability-zone"
}

data "aws_subnet" "candidates" {
  for_each = toset(data.aws_subnets.default.ids)
  id       = each.value
}

locals {
  # First default subnet in an AZ that offers the chosen instance type.
  subnet_id = sort([
    for s in data.aws_subnet.candidates : s.id
    if contains(data.aws_ec2_instance_type_offerings.available.locations, s.availability_zone)
  ])[0]
}

# Latest Ubuntu 24.04 LTS AMI published by Canonical.
data "aws_ssm_parameter" "ubuntu" {
  name = "/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id"
}

resource "aws_key_pair" "deployer" {
  key_name   = "${var.prefix}-deployer"
  public_key = var.ssh_public_key
}

resource "aws_security_group" "app" {
  name        = "${var.prefix}-sg"
  description = "CineVault: HTTP from anywhere, SSH from the Jenkins machine"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  ingress {
    description = "HTTP"
    from_port   = var.app_port
    to_port     = var.app_port
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "All outbound"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "${var.prefix}-sg" }
}

resource "aws_instance" "app" {
  ami                         = data.aws_ssm_parameter.ubuntu.value
  instance_type               = var.instance_type
  subnet_id                   = local.subnet_id
  key_name                    = aws_key_pair.deployer.key_name
  vpc_security_group_ids      = [aws_security_group.app.id]
  associate_public_ip_address = true

  root_block_device {
    volume_type           = "gp3"
    volume_size           = var.root_volume_gb
    delete_on_termination = true
  }

  metadata_options {
    http_tokens = "required"
  }

  # A new AMI release must not replace the running server.
  lifecycle {
    ignore_changes = [ami]
  }

  tags = { Name = "${var.prefix}-server" }
}

# Fixed public IP that survives stop/start.
resource "aws_eip" "app" {
  instance = aws_instance.app.id
  domain   = "vpc"
  tags     = { Name = "${var.prefix}-eip" }
}
