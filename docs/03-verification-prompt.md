# 검증 요청 프롬프트

- 기록일: 2026-12-01
- 결과: [04-verification-report.md](04-verification-report.md)

```
승인 된 요구사항과 실제 웹 구현결과를 비교 검증해줘.
1.피그마 원본과 브러우저 스크린샷을 비교해서 검증해줘
2.위치, 크기, 간격, 폰트, 컬러, 이미지, 컨포넌트들을 확인해줘.
3.pc, 모바일에서 잘림, 링크, 입력, 상태를 테스트해줘.
4.Pass/Fall/Waringin/Note tasted/N/A 근거를 기록해줘.
5. 오류 수정 후 재검증하고 결정 번경은 승인을 받아.

프롬프트와 검증 결과를 로컬 MD에 저장해. 미검증항목은 Pass 처리하지마.
```

해석:
- 판정값은 **Pass / Fail / Warning / Not tested / N/A** 5종으로 기록 ("Fall"=Fail, "Waringin"=Warning, "Note tasted"=Not tested 로 해석).
- "승인된 요구사항" = [01-design-investigation.md](01-design-investigation.md) 5장 결정 사항 + Figma 원본.
- 결정 변경(디자인·결정 사항과 다르게 가는 것)은 수정하지 않고 승인 요청으로 남김.
