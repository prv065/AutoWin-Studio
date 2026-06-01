package com.autowin.studio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AutowinStudioApplication {

    public static void main(String[] args) {
        SpringApplication.run(AutowinStudioApplication.class, args);
    }
}
