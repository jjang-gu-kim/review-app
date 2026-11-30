package com.kyobo.product;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// 11_04: 화면은 CloudFront(S3), API는 서버 — 주소(출처)가 달라졌다.
// 허용한 화면 주소에서 온 요청에만 Access-Control-Allow-Origin을 붙여 답한다 (9장 CORS).
// 주소는 서버마다 다르니 app.env의 APP_CORS_ALLOWED_ORIGINS로 받는다 (끝에 / 없이, 여러 개면 쉼표).
// 비어 있으면 아무 주소도 허용하지 않는다. * (모두 허용)는 쓰지 않는다 (최소 권한).
@Configuration
public class WebConfig implements WebMvcConfigurer {

	@Value("${app.cors.allowed-origins:}")
	private String[] allowedOrigins;

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/product/**")
				.allowedOrigins(allowedOrigins)
				.allowedMethods("GET", "POST");
		// 화면 아래 "응답한 서버" 표시용 — 읽기만
		registry.addMapping("/actuator/info")
				.allowedOrigins(allowedOrigins)
				.allowedMethods("GET");
	}
}
