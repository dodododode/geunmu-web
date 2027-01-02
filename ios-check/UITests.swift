import XCTest

// 가상 아이폰에서 앱을 사람처럼 눌러 보고, 화면 크기·확대·오류를 /tmp/gw.txt 에 적습니다. (스토어에 올라가는 앱에는 들어가지 않습니다.)
final class CheckUITests: XCTestCase {
    let app = XCUIApplication()
    let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    var shot = 0

    func note(_ s: String) {
        let line = "STEP " + s + "\n"
        if let h = FileHandle(forWritingAtPath: "/tmp/gw.txt") {
            h.seekToEndOfFile(); h.write(line.data(using: .utf8)!); h.closeFile()
        }
    }
    func pause(_ t: Double = 1.2) { RunLoop.current.run(until: Date().addingTimeInterval(t)) }
    func snap(_ n: String) {
        shot += 1
        let tag = ProcessInfo.processInfo.environment["GW_TAG"] ?? name.replacingOccurrences(of: " ", with: "_").filter { $0.isLetter || $0 == "_" }
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/gwout/\(tag)_\(String(format: "%02d", shot))_\(n).png"))
    }
    func find(_ label: String, exact: Bool = true) -> XCUIElement {
        let p = exact ? NSPredicate(format: "label == %@", label) : NSPredicate(format: "label CONTAINS %@", label)
        return app.webViews.descendants(matching: .any).matching(p).firstMatch
    }
    @discardableResult func tap(_ label: String, exact: Bool = true, wait: Double = 6) -> Bool {
        let e = find(label, exact: exact)
        guard e.waitForExistence(timeout: wait) else { note("없음 [\(label)]"); return false }
        let f = e.frame
        note("누름 [\(label)] \(Int(f.minX)),\(Int(f.minY)) \(Int(f.width))x\(Int(f.height))")
        let w = app.frame
        if f.midX < 0 || f.midX > w.width || f.midY < 0 || f.midY > w.height { note("화면 밖 [\(label)]"); if f.midY < 0 { app.swipeDown() } else { app.swipeUp() }; pause(1) }
        find(label, exact: exact).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        pause()
        return true
    }
    // 시스템이 묻는 창(추적·사진)을 넘깁니다.
    func system(_ words: [String], wait: Double = 4) {
        for w in words {
            let b = board.buttons.matching(NSPredicate(format: "label CONTAINS %@", w)).firstMatch
            if b.waitForExistence(timeout: wait) { note("시스템 창 [\(b.label)]"); b.tap(); pause(1); return }
        }
        note("시스템 창 없음 \(words)")
    }
    func state(_ s: String) {
        pause(0.8)
        let me = find("메뉴"); let t = me.exists ? me.frame : .zero
        note("상태 <\(s)> 앱=\(app.state.rawValue) 메뉴단추=\(Int(t.minX)),\(Int(t.minY)) 키보드=\(app.keyboards.count)")
        snap(s)
    }

    func run(_ home: String?) {
        continueAfterFailure = true
        if let home { app.launchEnvironment["GW_HOME"] = home }
        app.launch()
        note("===== 시작 \(home ?? "공개된 웹")")
        if !app.webViews.firstMatch.waitForExistence(timeout: 30) { note("웹 화면 없음") }
        _ = app.webViews.textFields.firstMatch.waitForExistence(timeout: 30)
        state("welcome")
        let n = app.webViews.textFields.firstMatch
        if n.waitForExistence(timeout: 10) { n.tap(); pause(); state("name-keyboard"); n.typeText("Kim") } else { note("이름 칸 없음") }
        tap("시작하기"); state("shift")
        tap("교대근무를 안 해요"); pause(2); state("calendar")
        // 날짜 → 일정
        tap("15"); state("day")
        tap("일정 추가"); state("event-form")
        let t = app.webViews.textFields.firstMatch
        if t.waitForExistence(timeout: 5) { t.tap(); pause(0.6); t.typeText("Test event") }
        state("event-typed")
        for l in ["시작 날짜", "종료 날짜"] {
            if tap(l) { state("date-open"); app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.08)).tap(); pause(); state("date-closed") }
        }
        // 키보드를 켠 채 나갔다 오기
        let t2 = app.webViews.textFields.firstMatch
        if t2.exists { t2.tap(); pause(); XCUIDevice.shared.press(.home); pause(3); app.activate(); pause(2); state("back-with-keyboard") }
        tap("매주"); tap("일정 추가"); state("saved")
        tap("닫기", wait: 2); state("closed")
        // 메뉴에 있는 것 하나씩
        for m in ["공유", "근무 설정", "테마 바꾸기", "배경화면 만들기", "PC 연결", "백업", "알림", "사용법", "문의사항", "개인정보 처리방침", "내 데이터 삭제"] {
            guard tap("메뉴") else { state("menu-missing"); continue }
            guard tap(m, wait: 3) else { tap("닫기", wait: 2); continue }
            pause(1); state("open-\(m)")
            if m == "배경화면 만들기" {
                pause(2); tap("사진으로 저장하기"); pause(3)
                note("저장 결과: " + app.webViews.staticTexts.allElementsBoundByIndex.map { $0.label }.filter { $0.contains("저장") || $0.contains("사진") }.joined(separator: " / "))
            }
            if m == "공유" || m == "백업" || m == "문의사항" {
                let f = app.webViews.textFields.firstMatch
                if f.waitForExistence(timeout: 3) { f.tap(); pause(); state("typing-\(m)"); f.typeText("ABC"); pause(0.5) }
            }
            if m == "문의사항" {
                let v = app.webViews.textViews.firstMatch
                if v.exists { v.tap(); pause(); v.typeText("hello"); state("typing2-\(m)") }
            }
            let a = app.alerts.firstMatch
            if a.exists { note("확인창: \(a.label) \(a.staticTexts.allElementsBoundByIndex.map { $0.label })"); a.buttons["취소"].tap(); pause() }
            if !tap(m == "근무 설정" || m == "테마 바꾸기" ? "완료" : "닫기", wait: 3) {
                // 다른 화면으로 넘어간 경우(사용법 등)는 뒤로 밀어 돌아옵니다.
                app.coordinate(withNormalizedOffset: CGVector(dx: 0.0, dy: 0.5)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5))); pause(2)
            }
            state("after-\(m)")
        }
        tap("›"); tap("‹"); state("month")
        XCUIDevice.shared.press(.home); pause(3); app.activate(); pause(2); state("resume")
        app.terminate(); app.launch(); pause(4); state("relaunch")
        note("===== 끝")
    }

    func testLive() { run(nil) }
    func testNext() { run("http://localhost:8123/") }
}
