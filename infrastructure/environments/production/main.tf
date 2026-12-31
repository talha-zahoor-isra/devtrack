provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

data "aws_caller_identity" "current" {}
data "aws_partition" "current" {}

module "networking" {
  source              = "../../modules/networking"
  project_name        = var.project_name
  vpc_cidr            = var.vpc_cidr
  public_subnet_cidrs = var.public_subnet_cidrs
  availability_zones  = var.availability_zones
  container_port      = var.container_port
}

module "ecr" {
  source               = "../../modules/ecr"
  project_name         = var.project_name
  image_tag_mutability = "IMMUTABLE"
}

module "secrets" {
  source       = "../../modules/secrets"
  project_name = var.project_name
}

module "alb" {
  source             = "../../modules/alb"
  project_name       = var.project_name
  vpc_id             = module.networking.vpc_id
  alb_security_group = module.networking.alb_security_group_id
  ecs_security_group = module.networking.ecs_security_group_id
  public_subnet_ids  = module.networking.public_subnet_ids
  health_check_path  = var.health_check_path
  container_port     = var.container_port
}

module "iam" {
  source                      = "../../modules/iam"
  project_name                = var.project_name
  aws_account_id              = data.aws_caller_identity.current.account_id
  aws_partition               = data.aws_partition.current.partition
  aws_region                  = var.aws_region
  ecr_repository_arn          = module.ecr.repository_arn
  frontend_ecr_repository_arn = module.ecr.frontend_repository_arn
  ecr_repository_url          = module.ecr.repository_url
  ecs_cluster_name            = "${var.project_name}-${var.environment}"
  ecs_service_name            = "${var.project_name}-backend"
  task_execution_role_name    = "${var.project_name}-ecs-execution"
  github_repository           = var.github_repository
  github_branch               = var.github_branch
  application_secret_arn      = module.secrets.secret_arn
}

module "ecs" {
  source                      = "../../modules/ecs"
  project_name                = var.project_name
  environment                 = var.environment
  aws_region                  = var.aws_region
  public_subnet_ids           = module.networking.public_subnet_ids
  ecs_security_group_id       = module.networking.ecs_security_group_id
  target_group_arn            = module.alb.target_group_arn
  execution_role_arn          = module.iam.ecs_execution_role_arn
  task_role_arn               = module.iam.ecs_task_role_arn
  ecr_repository_url          = module.ecr.repository_url
  image_tag                   = var.initial_image_tag
  container_port              = var.container_port
  desired_count               = var.desired_count
  cpu                         = var.task_cpu
  memory                      = var.task_memory
  health_check_path           = var.health_check_path
  secret_arn                  = module.secrets.secret_arn
  log_group_name              = "/ecs/${var.project_name}/backend"
  mongodb_secret_json_key     = var.mongodb_secret_json_key
  jwt_secret_json_key         = var.jwt_secret_json_key
  depends_on                  = [module.iam]
  frontend_ecr_repository_url = module.ecr.frontend_repository_url
  frontend_target_group_arn   = module.alb.frontend_target_group_arn
}

module "monitoring" {
  source             = "../../modules/monitoring"
  project_name       = var.project_name
  environment        = var.environment
  ecs_cluster_name   = module.ecs.cluster_name
  ecs_service_name   = module.ecs.service_name
  log_retention_days = var.log_retention_days
  alarm_email        = var.alarm_email
}

module "frontend" {
  source            = "../../modules/frontend"
  project_name      = var.project_name
  environment       = var.environment
  enable_versioning = var.enable_frontend_bucket_versioning
}