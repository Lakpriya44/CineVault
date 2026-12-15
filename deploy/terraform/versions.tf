terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # State lives outside the Jenkins workspace so a workspace wipe never
  # loses track of the EC2 instance. Jenkins passes the path with
  #   terraform init -backend-config="path=..."
  backend "local" {}
}

provider "aws" {
  region = var.aws_region
  # Credentials come from AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
  # (Jenkins credential) or the AWS CLI profile of the Jenkins user.

  default_tags {
    tags = {
      Project   = "cinevault"
      ManagedBy = "terraform"
    }
  }
}
