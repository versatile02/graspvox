package com.graspvox.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class GraspvoxApplication {

    public static void main(String[] args) {
        SpringApplication.run(GraspvoxApplication.class, args);
    }
}
