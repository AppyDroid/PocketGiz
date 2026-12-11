extern crate winres;

fn main() {
    // This script only runs when compiling for Windows.
    // It embeds the .ico file directly into the generated .exe file.
    if cfg!(target_os = "windows") {
        let mut res = winres::WindowsResource::new();

        // Point this to your custom .ico file in the assets folder
        // (Make sure the filename matches your actual .ico asset name, e.g., icon.ico or pockethle-logo.ico)
        res.set_icon("assets/icon.ico");

        // Embed file properties into the .exe metadata matching Gizmondulator
        res.set("FileDescription", "Gizmondulator Desktop Frontend");
        res.set("ProductName", "Gizmondulator");
        res.set("OriginalFilename", "gizmondulator.exe");

        res.compile().unwrap();
    }
}