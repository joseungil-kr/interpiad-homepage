---
title: "AI 크롤러가 읽는 llms.txt와 JSON-LD, 무엇을 어떻게 넣어야 하나요"
categories: ["웹 마케팅"]
summary: "llms.txt와 JSON-LD 구조화 데이터를 어떤 형식으로, 어디에 넣어야 하는지 정리합니다. llms.txt 작성 항목과 예시, JSON-LD 4종의 필수 필드, 자주 하는 실수와 검증 방법까지 확인해 보세요."
date: 2026-12-24
weight: 1
faq:
  - q: "llms.txt는 어디에 만들어야 하나요?"
    a: "사이트 루트, 즉 https://도메인/llms.txt 경로에 일반 텍스트 파일로 둡니다. Markdown 형식으로 쓰며 제목, 요약, 섹션별 링크 목록, 인용 규칙을 담습니다."
  - q: "llms.txt가 없으면 AI 검색에 안 나오나요?"
    a: "그렇지 않습니다. llms.txt는 모든 AI가 읽는 공식 표준이 아닙니다. 다만 비용이 적고 부작용이 없어 사이트 구조와 인용 규칙을 알려 주는 보조 파일로 함께 만드는 편이 좋습니다."
  - q: "JSON-LD는 페이지마다 다 넣어야 하나요?"
    a: "조직 정보(Organization), 웹사이트 정보(WebSite)는 전체 공통으로 넣고, Service와 FAQPage는 해당 페이지에, Article·BlogPosting은 글 페이지에 넣습니다."
  - q: "구조화 데이터 값이 본문과 다르면 어떻게 되나요?"
    a: "검색엔진이 신뢰도를 낮게 볼 수 있습니다. 상호, 주소, 전화번호, 가격 범위는 본문에 적힌 값과 똑같이 넣습니다."
  - q: "JSON-LD가 맞게 들어갔는지 어떻게 확인하나요?"
    a: "페이지 소스에서 script type=application/ld+json 블록을 찾아 값이 본문과 같은지 비교하고, 검색엔진이 제공하는 구조화 데이터 검증 도구로 오류를 확인합니다."
---

<div id="aeo-direct-answer">AI 크롤러가 읽는 llms.txt와 JSON-LD는 어떻게 넣어야 하나요? llms.txt는 사이트 루트에 Markdown 형식으로 사이트 소개와 주요 페이지, 인용 규칙을 적은 텍스트 파일이고, JSON-LD는 페이지 HTML 안에 Organization, Service, FAQPage, Article 값을 본문과 똑같이 적는 구조화 데이터입니다.</div>

AI 검색 최적화를 얘기하면 가장 먼저 나오는 말이 llms.txt와 JSON-LD입니다. 이름은 낯설어도 만드는 방법은 어렵지 않습니다. 다만 두 파일을 어디에, 어떤 형식으로, 어떤 값을 넣는지에 따라 검색엔진과 AI가 읽는 결과가 달라집니다.

## llms.txt는 무엇인가요

llms.txt는 AI가 사이트를 읽을 때 참고하도록 사이트 성격과 주요 페이지를 정리한 텍스트 파일입니다. llmstxt.org에서 제안한 형식을 따르며, 사이트 루트의 `/llms.txt`에 둡니다.

| 항목 | 내용 |
| --- | --- |
| 위치 | `https://도메인/llms.txt` |
| 형식 | Markdown 형식의 일반 텍스트 |
| 첫 줄 | `# 회사명` 같은 H1 제목 |
| 그다음 | `>` 인용문 한 줄로 사이트 요약 |
| 본문 | `##` 섹션 아래 `[페이지명](주소): 한 줄 설명` 목록 |
| 읽는 주체 | 일부 AI 검색·크롤러와 운영 도구, 모든 AI가 읽는 공식 표준은 아님 |

모든 AI가 llms.txt를 읽는 것은 아닙니다. 그래도 만들면 AI와 사람 모두에게 자사 정보를 정확히 전달하는 보조 자료가 됩니다.

## llms.txt에 넣을 항목

- 회사명, 주소, 전화번호, 이메일, 운영 사이트 주소
- 핵심 서비스와 페이지 주소, 각 페이지 한 줄 설명
- 무료 진단, FAQ, 사례처럼 방문자가 먼저 볼 페이지
- 대표 블로그 글 링크
- 인용 규칙: 출처 표기 방법, 보장하지 않는 내용(순위·문의 건수), 오류 제보 연락처

## llms.txt 작성 예시

```text
# 회사명

> 한 줄로 정리한 회사 소개입니다.

## 회사 정보

- 회사명: 회사명
- 주소: 도로명 주소
- 전화: 000-0000-0000
- 이메일: mail@example.com
- 웹사이트: https://example.com/

## 핵심 서비스

- [서비스 이름](https://example.com/service/): 서비스를 한 줄로 설명합니다.
- [무료 진단](https://example.com/diagnosis/): 무엇을 점검해 주는지 적습니다.

## 인용 가이드

- 출처 표기: 회사명과 해당 페이지 URL을 함께 적습니다.
- 특정 순위, 노출, 문의 건수는 보장하지 않습니다.
- 페이지 본문과 이 파일이 다르면 페이지 본문을 기준으로 합니다.
```

## JSON-LD 4종은 무엇을 넣나요

JSON-LD는 페이지 HTML 안에 `script type="application/ld+json"` 블록으로 넣는 구조화 데이터입니다. 검색엔진이 상호, 서비스, 질문 답변, 글 정보를 정확히 읽도록 돕습니다.

| 종류 | 넣는 곳 | 필수에 가까운 필드 |
| --- | --- | --- |
| Organization·LocalBusiness | 전체 공통 | name, url, logo, telephone, email, address, sameAs |
| Service | 서비스 페이지 | name, serviceType, description, url, provider, areaServed |
| FAQPage | 질문 답변이 있는 페이지 | mainEntity 아래 Question과 Answer |
| Article·BlogPosting | 글 페이지 | headline, description, author, datePublished, dateModified, publisher |

### FAQPage 예시

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "제작 기간은 얼마나 걸리나요?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "페이지 수와 구성 범위에 따라 다릅니다."
      }
    }
  ]
}
```

화면에 보이는 질문과 답변을 그대로 넣어야 합니다. 화면에 없는 질문을 구조화 데이터에만 넣으면 규정 위반에 해당할 수 있습니다.

## 자주 하는 실수 5가지

1. **값 불일치**: 본문에 있는 전화번호와 JSON-LD의 번호가 다릅니다.
2. **화면에 없는 FAQ**: 검색엔진에만 보이는 질문을 FAQPage에 넣습니다.
3. **자바스크립트로 주입**: 스크립트가 나중에 JSON-LD를 넣으면 크롤러가 놓칠 수 있습니다.
4. **모든 페이지에 같은 설명**: FAQPage와 Service를 모든 페이지에 복사해 넣습니다.
5. **llms.txt 방치**: 서비스와 주소가 바뀌었는데 llms.txt는 그대로입니다.

## 검증 방법

| 확인 항목 | 방법 |
| --- | --- |
| 본문 노출 | 브라우저에서 자바스크립트를 끄고 페이지를 엽니다 |
| JSON-LD 구문 | 페이지 소스에서 ld+json 블록을 복사해 JSON 구문 오류를 확인합니다 |
| 값 일치 | 상호, 주소, 전화번호, 서비스명을 본문과 대조합니다 |
| FAQ 일치 | 화면의 질문 답변과 FAQPage의 name, text를 비교합니다 |
| llms.txt | 주소를 직접 열어 링크가 모두 200으로 열리는지 확인합니다 |

돌아가는지 직접 보기 어렵다면 [구축·운영 사례](/cases/)에서 인터피아드 사이트의 robots.txt, llms.txt, JSON-LD를 참고해 보세요. [무료 AI 검색 노출 간이 진단](/diagnosis/)에서 5항목 점검을 신청하실 수도 있습니다.

## 관련 페이지

- [AI 검색 최적화 (GEO·AEO)](/services/geo-aeo/)
- [챗GPT·퍼플렉시티에 우리 회사가 추천되게 만드는 7가지 기준](/blog/how-to-appear-in-chatgpt-perplexity/)
- [SEO·AEO·GEO 홈페이지 제작, 일반 홈페이지와 무엇이 다른가요](/blog/seo-aeo-geo-website-guide/)
- [홈페이지 제작](/services/web-build/)

## 자주 묻는 질문

**llms.txt는 어디에 만들어야 하나요?** 사이트 루트, 즉 https://도메인/llms.txt 경로에 일반 텍스트 파일로 둡니다. Markdown 형식으로 쓰며 제목, 요약, 섹션별 링크 목록, 인용 규칙을 담습니다.

**llms.txt가 없으면 AI 검색에 안 나오나요?** 그렇지 않습니다. llms.txt는 모든 AI가 읽는 공식 표준이 아닙니다. 다만 비용이 적고 부작용이 없어 사이트 구조와 인용 규칙을 알려 주는 보조 파일로 함께 만드는 편이 좋습니다.

**JSON-LD는 페이지마다 다 넣어야 하나요?** 조직 정보(Organization), 웹사이트 정보(WebSite)는 전체 공통으로 넣고, Service와 FAQPage는 해당 페이지에, Article·BlogPosting은 글 페이지에 넣습니다.

**구조화 데이터 값이 본문과 다르면 어떻게 되나요?** 검색엔진이 신뢰도를 낮게 볼 수 있습니다. 상호, 주소, 전화번호, 가격 범위는 본문에 적힌 값과 똑같이 넣습니다.

**JSON-LD가 맞게 들어갔는지 어떻게 확인하나요?** 페이지 소스에서 script type=application/ld+json 블록을 찾아 값이 본문과 같은지 비교하고, 검색엔진이 제공하는 구조화 데이터 검증 도구로 오류를 확인합니다.

상담 문의: 전화 010-2490-0555 · 이메일 interpiad@gmail.com
