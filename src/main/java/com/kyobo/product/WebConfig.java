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
		// 12_02: allowedOrigins → allowedOriginPatterns — 주소에 * 를 쓸 수 있다.
		// PR 미리 보기 주소(deploy-preview-번호--내사이트.netlify.app)는 번호가 매번 달라서 번호 자리만 * 로 받는다.
		// https://*.netlify.app 처럼 쓰면 Netlify의 모든 사이트가 허용되니 사이트 이름은 반드시 고정한다.
		registry.addMapping("/product/**")
				.allowedOriginPatterns(allowedOrigins)
				.allowedMethods("GET", "POST");
		// 화면 아래 "응답한 서버" 표시용 — 읽기만 (미리 보기 화면에서도 보이게 같은 패턴을 쓴다)
		registry.addMapping("/actuator/info")
				.allowedOriginPatterns(allowedOrigins)
				.allowedMethods("GET");
	}
}
