---
title: "구축·운영 사례"
seo_title: "구축·운영 사례 | SEO·AEO·GEO 기술 요소 확인"
description: "인터피아드가 직접 운영하는 자사 사이트에 실제로 적용한 SEO·AEO·GEO 기술 요소를 라이브 URL과 함께 정리했습니다. 확인된 사실만 적었고, 검색 순위나 문의 건수는 보장하지 않습니다."
type: "landing"
layout: "single"
url: "/cases/"
eyebrow: "CASES"
summary: "허위 고객사나 지어낸 수치 없이, 인터피아드가 직접 운영하는 사이트에 실제로 적용한 기술 요소만 정리했습니다. 각 사이트의 robots.txt, llms.txt, 구조화 데이터, 사이트맵은 아래 URL에서 직접 확인하실 수 있습니다."
faq:
  - q: "소개된 사례는 실제 고객사인가요?"
    a: "아니요. 이 페이지에는 인터피아드가 직접 운영하는 자사 사이트만 정리했습니다. 고객사 이름과 수치는 동의 없이 공개하지 않으며, 공개 가능한 사례가 생기면 동의를 받은 뒤 추가합니다."
  - q: "사이트맵 URL 수 같은 수치는 믿을 수 있나요?"
    a: "표시한 URL 수와 구조화 데이터 종류는 2026년 12월 24일 라이브 사이트에서 직접 확인한 값입니다. 검색 순위나 문의 건수처럼 변동하는 수치는 적지 않았습니다."
  - q: "우리 사이트도 사례로 올려 주나요?"
    a: "고객 동의가 있으면 공개 범위를 정해 추가합니다. 기본적으로 고객사 이름, 주소, 수치는 공개하지 않습니다."
lastmod: 2026-12-24T21:07:54+09:00
---

<div id="aeo-direct-answer">구축·운영 사례에는 무엇이 정리되어 있나요? 인터피아드가 직접 운영하는 6개 사이트(interpiad.com, hongbo.interpiad.com, nalmada.net, event.nalmada.net, bohumcase.com, dongbiz.com)에 실제로 적용한 robots.txt AI 봇 허용, llms.txt, JSON-LD 구조화 데이터, 사이트맵을 2026년 12월 24일 기준으로 확인해 정리했습니다.</div>

AI 검색 최적화 사례를 내세우는 곳은 많지만, 무엇을 바꿨는지 직접 열어 볼 수 있는 경우는 드뭅니다. 인터피아드는 자사 사이트에 먼저 적용한 내용을 공개해 두었습니다. 아래 표의 URL을 열어 robots.txt, llms.txt, 페이지 소스의 JSON-LD를 직접 확인해 보세요.

## 한눈에 보는 6개 사이트

| 사이트 | 성격 | 확인된 SEO·AEO·GEO 요소 |
| --- | --- | --- |
| interpiad.com | 인터피아드 본사 홈페이지 | 정적 HTML, JSON-LD, llms.txt, robots.txt AI 봇 허용, 사이트맵 자동 생성, IndexNow 제출 |
| hongbo.interpiad.com | 무료 홍보 게시판·홍보 데이터 허브 | Organization·PostalAddress JSON-LD, llms.txt, 사이트맵 약 390개 URL |
| nalmada.net | 한국 사이트 링크 포털(휴먼·AI 비서 겸용) | AI 봇 7종 허용, llms.txt, Organization·WebSite·CollectionPage·ItemList·FAQPage JSON-LD |
| event.nalmada.net | 무로그인 설문·퀴즈 경품 모음 | AI 봇 7종 허용, llms.txt, FAQPage JSON-LD, 사이트맵 16개 URL |
| bohumcase.com | 금감원 보험 분쟁 사례 검색 | llms.txt, WebSite·SearchAction·BreadcrumbList JSON-LD, 사이트맵 인덱스와 3개 분할 사이트맵 |
| dongbiz.com | 네이버 플레이스 순위 분석 서비스 | FAQPage(8문답)·Organization·WebSite JSON-LD, llms.txt, 사이트맵 99개 URL |

## interpiad.com, 본사 홈페이지

- **주소**: [interpiad.com](https://interpiad.com/)
- **특징**: 2026년 12월 SEO·AEO·GEO 개편으로 홈, 서비스 페이지, 신규 블로그 7편을 정비했습니다.
- **적용 요소**: Hugo로 만든 정적 HTML, Organization·LocalBusiness·ProfessionalService·WebSite 공통 JSON-LD, 서비스 페이지 Service·FAQPage, 블로그 글 Article·BlogPosting·FAQPage, 브레드크럼 BreadcrumbList, llms.txt, robots.txt AI 봇 허용, 사이트맵 자동 생성, IndexNow 자동 제출, 구글 서치콘솔·네이버 서치어드바이저 소유확인.

확인 방법: [robots.txt](https://interpiad.com/robots.txt) · [llms.txt](https://interpiad.com/llms.txt) · [sitemap.xml](https://interpiad.com/sitemap.xml)

## hongbo.interpiad.com, 홍보 게시판

- **주소**: `https://hongbo.interpiad.com/`
- **특징**: 소상공인 누구나 글을 올려 검색과 AI에 노출할 수 있도록 만든 무료 홍보 게시판입니다.
- **적용 요소**: Organization·PostalAddress JSON-LD, llms.txt, 사이트맵 약 390개 URL, robots.txt에서 API·파라미터 URL 차단, 페이지별 canonical과 Open Graph.

확인 방법: [robots.txt](https://hongbo.interpiad.com/robots.txt) · [llms.txt](https://hongbo.interpiad.com/llms.txt) · [sitemap.xml](https://hongbo.interpiad.com/sitemap.xml)

## nalmada.net, 사이트 링크 포털

- **주소**: [nalmada.net](https://nalmada.net/)
- **특징**: 사람과 AI 비서가 함께 쓰는 한국 사이트 링크 포털입니다.
- **적용 요소**: robots.txt에서 GPTBot, OAI-SearchBot, PerplexityBot, Perplexity-User, ClaudeBot, Claude-Web, Google-Extended 7종 허용, llms.txt, Organization·ImageObject·WebSite·WebPage·CollectionPage·ItemList·FAQPage JSON-LD, canonical.

확인 방법: [robots.txt](https://nalmada.net/robots.txt) · [llms.txt](https://nalmada.net/llms.txt)

## event.nalmada.net, 이벤트·핫딜 모음

- **주소**: [event.nalmada.net](https://event.nalmada.net/)
- **특징**: 무로그인 설문·퀴즈 경품 이벤트를 모아 놓은 서비스입니다.
- **적용 요소**: AI 봇 7종 허용 robots.txt, llms.txt, FAQPage·Organization·WebSite JSON-LD, 사이트맵 16개 URL.

확인 방법: [robots.txt](https://event.nalmada.net/robots.txt) · [llms.txt](https://event.nalmada.net/llms.txt) · [sitemap.xml](https://event.nalmada.net/sitemap.xml)

## bohumcase.com, 금감원 보험 분쟁 사례 검색

- **주소**: [bohumcase.com](https://bohumcase.com/)
- **특징**: 금융감독원 보험 분쟁 사례를 검색하고 읽을 수 있는 사이트입니다.
- **적용 요소**: llms.txt, WebSite·SearchAction·BreadcrumbList JSON-LD, 사이트맵 인덱스와 sitemap-static·sitemap-hubs·sitemap-cases 3개 분할 사이트맵을 robots.txt에 등록.

확인 방법: [robots.txt](https://bohumcase.com/robots.txt) · [llms.txt](https://bohumcase.com/llms.txt) · [sitemap.xml](https://bohumcase.com/sitemap.xml)

## dongbiz.com, 네이버 플레이스 순위 분석

- **주소**: [dongbiz.com](https://dongbiz.com/)
- **특징**: 상호나 전화번호로 내 매장의 네이버 플레이스 순위를 분석하는 무료 도구입니다.
- **적용 요소**: FAQPage(질문 8개)·Organization·WebSite·SearchAction JSON-LD, llms.txt, 사이트맵 99개 URL과 요금 사이트맵, robots.txt에서 /admin·/api/ 차단 및 /api/ai/ 허용.

확인 방법: [robots.txt](https://dongbiz.com/robots.txt) · [llms.txt](https://dongbiz.com/llms.txt) · [sitemap.xml](https://dongbiz.com/sitemap.xml)

## 이 페이지에 적지 않은 것

- 실제 고객사 이름, 주소, 계약 수치: 동의 없이 공개하지 않습니다.
- 검색 순위, 방문자 수, 문의 건수: 변동하는 수치를 성과로 적지 않았습니다.
- 확인하지 않은 인증, 수상, 후기: 모두 넣지 않았습니다.

인터피아드는 특정 순위나 AI 답변 노출을 보장하지 않습니다. 위 사례는 "이런 요소를 어떤 형태로 구현하는지"를 확인하시라고 공개한 기술 자료입니다.

## 내 사이트 점검과 다음 단계

- [무료 AI 검색 노출 간이 진단](/diagnosis/): 회사명, 홈페이지 주소, 업종만 보내 주시면 5항목을 점검합니다.
- [AI 검색 최적화 (GEO·AEO)](/services/geo-aeo/): 이미 있는 사이트의 문장과 데이터를 정비합니다.
- [SEO 홈페이지 제작](/services/seo-website/): 신규 구축·리뉴얼에서 검색 기준으로 구조를 설계합니다.
- [홈페이지 제작](/services/web-build/): 검색 기술 세팅을 기본으로 탑재한 제작입니다.
- [자주 묻는 질문](/faq/)

## 자주 묻는 질문

**소개된 사례는 실제 고객사인가요?** 아니요. 이 페이지에는 인터피아드가 직접 운영하는 자사 사이트만 정리했습니다. 고객사 이름과 수치는 동의 없이 공개하지 않으며, 공개 가능한 사례가 생기면 동의를 받은 뒤 추가합니다.

**사이트맵 URL 수 같은 수치는 믿을 수 있나요?** 표시한 URL 수와 구조화 데이터 종류는 2026년 12월 24일 라이브 사이트에서 직접 확인한 값입니다. 검색 순위나 문의 건수처럼 변동하는 수치는 적지 않았습니다.

**우리 사이트도 사례로 올려 주나요?** 고객 동의가 있으면 공개 범위를 정해 추가합니다. 기본적으로 고객사 이름, 주소, 수치는 공개하지 않습니다.
