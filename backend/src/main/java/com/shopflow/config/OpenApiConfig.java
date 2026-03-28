package com.shopflow.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI shopFlowOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("ShopFlow API")
                        .description("API REST pour la plateforme e-commerce ShopFlow")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Mohamed Abdourahmane")
                                .email("mmabdour@gmail.com")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Entrer le token JWT")));
    }
}
