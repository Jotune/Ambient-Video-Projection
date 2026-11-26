// Update the declarative rules on install or upgrade.
chrome.runtime.onInstalled.addListener(function () {
    chrome.declarativeContent.onPageChanged.removeRules(undefined, function () {
        chrome.declarativeContent.onPageChanged.addRules([{
            conditions: [
              // When it's youtube ...
              new chrome.declarativeContent.PageStateMatcher({
                  pageUrl: { hostEquals: 'www.youtube.com' }
              })
            ],
            // ... show the page action.
            actions: [new chrome.declarativeContent.ShowPageAction()]
        }]);
    });
});

////On installation
chrome.runtime.onInstalled.addListener(function () {
    if (details.reason == "install" || details.reason == "update") {
        chrome.tabs.create({ url: "http://ambivid.jcgv.space/" });
    }
});

chrome.pageAction.onClicked.addListener(function () {
    chrome.tabs.create({ url: "http://ambivid.jcgv.space/" });
});