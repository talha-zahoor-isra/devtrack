output "frontend_url" {
  value = module.frontend.website_url
}

output "frontend_bucket_name" {
  value = module.frontend.bucket_name
}

output "backend_api_url" {
  value = "http://${module.alb.dns_name}/api"
}

output "alb_dns_name" {
  value = module.alb.dns_name
}

output "ecr_repository_url" {
  value = module.ecr.repository_url
}

output "ecs_cluster_name" {
  value = module.ecs.cluster_name
}

output "ecs_service_name" {
  value = module.ecs.service_name
}

output "github_actions_role_arn" {
  value = module.iam.github_actions_role_arn
}

output "application_secret_arn" {
  value = module.secrets.secret_arn
}