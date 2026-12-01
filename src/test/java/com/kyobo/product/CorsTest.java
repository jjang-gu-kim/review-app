package com.kyobo.product;

import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import com.kyobo.product.ProductDtos.ProductResponse;

// 11_04: 허용한 화면 주소만 응답을 읽을 수 있다 (APP_CORS_ALLOWED_ORIGINS)
@WebMvcTest(controllers = { ProductController.class, ReviewController.class },
		properties = "app.cors.allowed-origins=https://my-review.netlify.app/") // 일부러 끝에 / — Spring이 떼고 비교한다
@Import(WebConfig.class)
class CorsTest {

	static final String ALLOWED = "https://my-review.netlify.app";

	@Autowired
	MockMvc mvc;

	@MockBean
	ProductService productService;

	@MockBean
	ReviewService reviewService;

	@Test
	void 허용한_화면_주소는_허가_헤더를_받는다() throws Exception {
		given(productService.getProduct(anyLong())).willReturn(new ProductResponse(2L, "펜", 1500, 5));

		mvc.perform(get("/product").param("number", "2").header("Origin", ALLOWED))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", ALLOWED));
	}

	@Test
	void 다른_주소는_403() throws Exception {
		mvc.perform(get("/product").param("number", "2").header("Origin", "https://evil.example.com"))
				.andExpect(status().isForbidden());
	}

	@Test
	void 설정값_끝의_슬래시는_Spring이_떼고_비교한다() throws Exception {
		given(productService.getProduct(anyLong())).willReturn(new ProductResponse(2L, "펜", 1500, 5));

		mvc.perform(get("/product").param("number", "2").header("Origin", ALLOWED))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", ALLOWED));
	}

	@Test
	void http로_적은_주소는_https_화면과_다른_출처() throws Exception {
		mvc.perform(get("/product").param("number", "2").header("Origin", "http://my-review.netlify.app"))
				.andExpect(status().isForbidden());
	}

	@Test
	void Origin_없는_curl은_CORS와_무관하게_200() throws Exception {
		given(productService.getProduct(anyLong())).willReturn(new ProductResponse(2L, "펜", 1500, 5));

		mvc.perform(get("/product").param("number", "2"))
				.andExpect(status().isOk())
				.andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
	}

	@Test
	void 리뷰_POST_사전_요청은_허용된다() throws Exception {
		mvc.perform(options("/product/2/reviews")
				.header("Origin", ALLOWED)
				.header("Access-Control-Request-Method", "POST")
				.header("Access-Control-Request-Headers", "Content-Type"))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", ALLOWED))
				.andExpect(header().string("Access-Control-Allow-Methods", "GET,POST"));
	}

	@Test
	void DELETE_사전_요청은_막힌다() throws Exception {
		mvc.perform(options("/product/2/reviews")
				.header("Origin", ALLOWED)
				.header("Access-Control-Request-Method", "DELETE"))
				.andExpect(status().isForbidden());
	}
}
