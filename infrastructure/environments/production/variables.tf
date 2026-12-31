variable "aws_region" {
  description = "AWS region for regional resources."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  type    = string
  default = "devtrack"
}

variable "environment" {
  type    = string
  default = "production"
}

variable "vpc_cidr" {
  type    = string
  default = "10.40.0.0/16"
}

variable "availability_zones" {
  description = "Two Availability Zones in aws_region."
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.40.1.0/24", "10.40.2.0/24"]
}

variable "github_repository" {
  description = "GitHub repository in owner/name format."
  type        = string
  default     = "talha-zahoor-isra/devtrack"
}

variable "github_branch" {
  type    = string
  default = "main"
}

variable "container_port" {
  description = "Port on which the Express server listens inside the container."
  type        = number
  default     = 5000
}

variable "health_check_path" {
  description = "Backend health endpoint. Add this route to Express if it does not exist."
  type        = string
  default     = "/health"
}

variable "desired_count" {
  type    = number
  default = 1
}

variable "task_cpu" {
  description = "Fargate CPU units. 256 = 0.25 vCPU."
  type        = number
  default     = 256
}

variable "task_memory" {
  description = "Fargate memory in MiB. 512 is valid with 256 CPU units."
  type        = number
  default     = 512
}

variable "initial_image_tag" {
  description = "Image tag that must already exist in ECR before first apply."
  type        = string
  default     = "bootstrap"
}

variable "mongodb_secret_json_key" {
  description = "JSON key in the Secrets Manager secret containing the MongoDB connection string."
  type        = string
  default     = "MONGODB_URI"
}

variable "jwt_secret_json_key" {
  description = "JSON key in the Secrets Manager secret containing the JWT signing secret."
  type        = string
  default     = "JWT_SECRET"
}

variable "log_retention_days" {
  type    = number
  default = 7
}

variable "alarm_email" {
  description = "Optional email for CloudWatch alarm notifications. Leave empty to disable SNS subscription."
  type        = string
  default     = ""
}

variable "cloudfront_price_class" {
  description = "CloudFront price class: PriceClass_100, PriceClass_200, or PriceClass_All."
  type        = string
  default     = "PriceClass_100"
}

variable "enable_frontend_bucket_versioning" {
  type    = bool
  default = false
}
