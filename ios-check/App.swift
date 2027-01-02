import SwiftUI
import WebKit

// 웹 달력을 가상 아이폰에서 눌러 보기 위한 시험용 껍데기입니다. 스토어 앱이 아닙니다.
func gwlog(_ s: String) {
    if let h = FileHandle(forWritingAtPath: "/tmp/gw.txt") { h.seekToEndOfFile(); h.write(("WEB " + s + "\n").data(using: .utf8)!); h.closeFile() }
}

final class Screen: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    let home = URL(string: ProcessInfo.processInfo.environment["GW_HOME"] ?? "https://dodododode.github.io/geunmu-web/")!
    var web: WKWebView!
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        let c = WKWebViewConfiguration()
        let bridge = "window.NativeApp={sync:function(j){},push:function(c){},wallpaper:function(u){window.webkit.messageHandlers.wallpaper.postMessage(String(u));},ver:function(){return '1.0.6';}};"
        c.userContentController.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        c.userContentController.addUserScript(WKUserScript(source: #"""
(function(){var p=function(o){try{window.webkit.messageHandlers.dbg.postMessage(JSON.stringify(o));}catch(e){}};window.addEventListener('error',function(e){p({ERR:String(e.message),at:String(e.filename).split('/').pop()+':'+e.lineno});});window.addEventListener('unhandledrejection',function(e){p({REJ:String(e.reason)});});var last='';setInterval(function(){var v=window.visualViewport,s=document.querySelector('.sheet.on'),c=s&&s.querySelector('.in'),r=c&&c.getBoundingClientRect(),a=document.activeElement;var o={w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sy:Math.round(scrollY),z:Math.round(v.scale*100)/100,vh:Math.round(v.height),vt:Math.round(v.offsetTop),vl:Math.round(v.offsetLeft),sheet:s?s.id:'',box:r?[Math.round(r.top),Math.round(r.bottom)]:0,act:a&&a!==document.body?(a.id||a.tagName):''};var j=JSON.stringify(o);if(j!==last){last=j;p(o);}},300);})();
"""#, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        c.userContentController.add(self, name: "dbg")
        c.userContentController.add(self, name: "wallpaper")
        web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let s = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: s.topAnchor, constant: 34),
            web.bottomAnchor.constraint(equalTo: s.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: s.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: s.trailingAnchor)
        ])
        web.load(URLRequest(url: home))
    }
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        if m.name == "wallpaper" {
            gwlog("배경화면 그림 \((m.body as? String ?? "").count)자")
            web.evaluateJavaScript("window.onWallpaper&&window.onWallpaper({ok:true})", completionHandler: nil)
            return
        }
        gwlog(m.body as? String ?? "")
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { gwlog("웹 화면이 꺼짐") }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { gwlog("열림 \(w.url?.lastPathComponent ?? "")") }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { gwlog("못 엶 \(e.localizedDescription)") }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "취소", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "확인", style: .default) { _ in completionHandler(true) })
        present(a, animated: true)
    }
}
struct Web: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> Screen { Screen() }
    func updateUIViewController(_ c: Screen, context: Context) {}
}
@main struct CheckApp: App {
    var body: some Scene { WindowGroup { Web().ignoresSafeArea().background(Color.white) } }
}
