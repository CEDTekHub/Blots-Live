// The Mac app: a small window that runs the game server and opens the teacher window.
import Cocoa

final class App: NSObject, NSApplicationDelegate {
    let server = Process(), hold = Pipe(), output = Pipe()
    var window: NSWindow!, status: NSTextField!, open: NSButton!, port = 0, text = "", awake: NSObjectProtocol?, quitting = false
    let data = URL(fileURLWithPath: ProcessInfo.processInfo.environment["BLOTS_DATA"] ?? NSHomeDirectory() + "/Library/Application Support/Blots Live")

    func applicationDidFinishLaunching(_ note: Notification) {
        menu(); draw()
        do { try prepare(); try start() } catch { fail(error.localizedDescription) }
        NSApp.activate(ignoringOtherApps: true)
    }

    func prepare() throws { try FileManager.default.createDirectory(at: data, withIntermediateDirectories: true) }

    func start() throws {
        let game = Bundle.main.resourceURL!.appendingPathComponent("game")
        server.executableURL = Bundle.main.bundleURL.appendingPathComponent("Contents/Helpers/node")
        server.arguments = [game.appendingPathComponent("server.js").path]
        server.currentDirectoryURL = game
        var env = ProcessInfo.processInfo.environment
        for key in ["PORT", "HOST_PASSWORD", "PUBLIC_URL", "NODE_OPTIONS"] { env[key] = nil }
        env["DATA_DIR"] = data.path; env["IN_APP"] = "1" // the server stops by itself if this app goes away
        server.environment = env
        server.standardInput = hold; server.standardOutput = output; server.standardError = output
        output.fileHandleForReading.readabilityHandler = { handle in
            let new = String(decoding: handle.availableData, as: UTF8.self)
            if new.isEmpty { handle.readabilityHandler = nil; return }
            DispatchQueue.main.async { self.heard(new) }
        }
        server.terminationHandler = { _ in DispatchQueue.main.async { if !self.quitting { self.fail("The game stopped. Quit Blots Live and open it again.") } } }
        try server.run()
        awake = ProcessInfo.processInfo.beginActivity(options: [.userInitiated, .idleSystemSleepDisabled], reason: "Running a class")
    }

    func heard(_ new: String) {
        text = String((text + new).suffix(4000))
        guard port == 0, let match = text.range(of: #"ready on port \d+"#, options: .regularExpression) else { return }
        port = Int(text[match].split(separator: " ").last!)!
        status.stringValue = "Ready. Keep this open while you play."
        open.isEnabled = true
        if ProcessInfo.processInfo.environment["BLOTS_QUIET"] == nil { openHost() }
    }

    func fail(_ message: String) { status.stringValue = message; open.isEnabled = false }
    @objc func openHost() { if port > 0 { NSWorkspace.shared.open(URL(string: "http://localhost:\(port)/teacher")!) } }
    @objc func showData() { NSWorkspace.shared.open(data) }

    func applicationShouldHandleReopen(_ app: NSApplication, hasVisibleWindows: Bool) -> Bool { window.makeKeyAndOrderFront(nil); return true }
    func applicationWillTerminate(_ note: Notification) {
        quitting = true
        if server.isRunning { server.terminate() }
    }

    func draw() {
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 380, height: 330), styleMask: [.titled, .closable, .miniaturizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Blots Live"; window.titlebarAppearsTransparent = true; window.titleVisibility = .hidden
        window.isReleasedWhenClosed = false; window.appearance = NSAppearance(named: .darkAqua)
        window.backgroundColor = NSColor(red: 0.07, green: 0.05, blue: 0.17, alpha: 1)
        let icon = NSImageView(image: NSApp.applicationIconImage)
        icon.widthAnchor.constraint(equalToConstant: 112).isActive = true; icon.heightAnchor.constraint(equalToConstant: 112).isActive = true
        let title = NSTextField(labelWithString: "Blots Live"); title.font = .systemFont(ofSize: 26, weight: .heavy)
        status = NSTextField(wrappingLabelWithString: "Starting…"); status.alignment = .center; status.textColor = .secondaryLabelColor; status.isSelectable = false
        status.preferredMaxLayoutWidth = 320
        open = NSButton(title: "Open teacher window", target: self, action: #selector(openHost)); open.keyEquivalent = "\r"; open.controlSize = .large; open.isEnabled = false
        let quit = NSButton(title: "Quit", target: NSApp, action: #selector(NSApplication.terminate(_:))); quit.controlSize = .large
        let buttons = NSStackView(views: [quit, open]), all = NSStackView(views: [icon, title, status, buttons])
        all.orientation = .vertical; all.spacing = 12; all.translatesAutoresizingMaskIntoConstraints = false
        window.contentView!.addSubview(all)
        NSLayoutConstraint.activate([all.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor), all.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)])
        window.center(); window.makeKeyAndOrderFront(nil)
    }

    func menu() {
        let bar = NSMenu(), item = NSMenuItem(), list = NSMenu()
        list.addItem(withTitle: "Open teacher window", action: #selector(openHost), keyEquivalent: "o").target = self
        list.addItem(withTitle: "Show saved classes in Finder", action: #selector(showData), keyEquivalent: "").target = self
        list.addItem(.separator())
        list.addItem(withTitle: "Hide Blots Live", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        list.addItem(withTitle: "Close window", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        list.addItem(withTitle: "Quit Blots Live", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.submenu = list; bar.addItem(item); NSApp.mainMenu = bar
    }
}

let app = NSApplication.shared, delegate = App()
app.setActivationPolicy(.regular)
app.delegate = delegate
app.run()
