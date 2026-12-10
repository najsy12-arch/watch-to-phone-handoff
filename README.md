# Watch-to-Phone Handoff

An offline JavaScript simulator for the opt-in journey from a watch to a phone app. This is not a pairing library, authentication protocol, watch app or tracking tool.

The simulated phone parses one example route, suggests installation when the app is missing, waits while signed out or using another synthetic profile, and asks before completing. Expiry and cancellation clear the pending example. There are no network calls, live routes, identifiers, or credentials, and the sample domain deliberately cannot resolve.

```sh
npm test
```

Uses the built-in Node.js test runner (Node.js 20+). No dependencies. Tested only as a local simulator; not tested on real hardware.

A real app would replace every mocked signal with its own verified account context and approved platform routing. A text match or client-side timer is not an authorization check. Real linking must be implemented and validated separately and must not expose live credentials in URLs or logs.

## 한국어

시계에서 시작한 요청을 휴대전화가 이어받을 때, 앱이 없거나 로그인하지 않았거나 다른 계정이 열려 있는 경우를 연습하는 예제입니다. 실제 시계 연결이나 인증을 하지 않으며 예제 값만 사용합니다.

Source preview. No reuse license has been selected yet.
