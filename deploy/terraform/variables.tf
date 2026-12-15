variable "prefix" {
  description = "Name prefix for every AWS resource."
  type        = string
  default     = "cinevault"
}

variable "aws_region" {
  description = "AWS region."
  type        = string
  default     = "ap-south-1"
}

variable "instance_type" {
  description = "EC2 instance type. t3.micro is free-tier eligible in most regions (use t2.micro where it is not)."
  type        = string
  default     = "t3.micro"
}

variable "root_volume_gb" {
  description = "Root disk size in GB (free tier covers up to 30 GB of gp3/gp2)."
  type        = number
  default     = 20
}

variable "ssh_public_key" {
  description = "SSH public key allowed to log in as the ubuntu user. Jenkins derives it from the private key credential."
  type        = string
}

variable "ssh_allowed_cidr" {
  description = "Source range allowed to reach SSH (port 22). Use the NCC machine's public IP as x.x.x.x/32."
  type        = string
  default     = "0.0.0.0/0"
}

variable "app_port" {
  description = "Public HTTP port of the frontend."
  type        = number
  default     = 80
}
