chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "capture") return;

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" }, (image) => {
    chrome.tabs.sendMessage(tab.id, {
      type: "SCREENSHOT",
      image,
    });
  });
});
