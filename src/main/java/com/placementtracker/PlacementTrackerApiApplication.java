package com.placementtracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class PlacementTrackerApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(PlacementTrackerApiApplication.class, args);
    }

}
