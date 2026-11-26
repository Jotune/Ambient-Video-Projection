// Ambivid configuration
//------------------------------------------------------------
const CONFIG = {
    ANIMATION_INTERVAL: 40,
    RESUME_INTERVAL: 30,
    CONTROL_BAR_WIDTH: 1114,
    BUTTON_ICON_SIZE: 18
};

// Initialization
//------------------------------------------------------------
var video; // The first video element on the page
var ambivid; // The Ambivid animation instance
var videoPlaying;
var player, playerParent, playerIndexInParent;
var zindex = 1999999999 + 1;
var ambividFullscreen = false; // Whether Ambivid itself entered fullscreen

window.addEventListener("yt-navigate-finish", function () {
    if (window.location.href.indexOf("/watch") != -1) {
        if (!document.getElementById("AmbividBtn")) {

            // Add the button to the player controls.
            createBtn().addEventListener('click', function () {
                StartAmbivid();
            });

            // Pause or resume the animation when fullscreen is toggled.
            document.getElementsByClassName("ytp-fullscreen-button")[0].addEventListener("click", function () {
                if (ambivid != null) {
                    if (ambivid.IsRunning()) {
                        ambivid.Pause();
                    } else {
                        ambivid.Resume();
                    }
                }
            });
        }
    }
});

// Start and stop methods
//------------------------------------------------------------
function StartAmbivid() {
    // Initialize Ambivid only if it is not already running.
    if (ambivid == null && window.location.href.indexOf("watch") > -1) {
        video = getVideo();

        // Set up the player and canvas.
        if (video != null) {
            player = getPlayer(); // The YouTube video player
            playerParent = player.parentNode;
            playerIndexInParent = Array.prototype.indexOf.call(playerParent.childNodes, player);

            if (!isTheaterMod()) {
                toggleTheaterMode();
            }

            createContainer();
            createCanvas();
            positionVideo();

            // Only enter fullscreen when the page is not already fullscreen,
            // so F11 and user-started fullscreen are left untouched.
            if (!document.fullscreenElement) {
                enterFullScreen();
                ambividFullscreen = true;
            }

            ambivid = new Ambivid(video);
            ambivid.Start();

            unloadScrollBars();
        } else {
            alert("There is no HTML5 video on this page");
        }
    }
}

function StopAmbivid() {
    // The animation may be paused (via the player fullscreen button) while the
    // overlay is still active, so stop whenever a session exists.
    if (ambivid != null) {
        ambivid.Stop();
        // Leave fullscreen only when Ambivid entered it; user fullscreen stays.
        if (ambividFullscreen) {
            exitFullScreen();
            ambividFullscreen = false;
        }
        toggleTheaterMode();
        resetpositionVideo();
        deleteContainer();
        reloadScrollBars();
        ambivid = null;
        // Resume playback only if the video was playing before Ambivid stopped.
        if (videoPlaying) video.play();
    }
}



document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        StopAmbivid();
    }
});

// The browser consumes Esc while fullscreen and exits it without firing this
// keydown handler, so stop Ambivid when its fullscreen state goes away too.
document.addEventListener("fullscreenchange", function () {
    if (ambivid != null && !document.fullscreenElement) {
        StopAmbivid();
    }
});

// Stop Ambivid when navigating to the previous or next video.
window.onpopstate = function () {
    StopAmbivid();
};

// Stop Ambivid when the clicked element is the container itself.
function stopAmbividWithClickOn(e) {
    if (e.target === this) {
        StopAmbivid();
    }
}


// Helper functions
//------------------------------------------------------------
function createBtn() {
    var ambividBtn = document.createElement('button');
    ambividBtn.id = "AmbividBtn";
    ambividBtn.title = "Start Ambivid";
    ambividBtn.classList.add("ytp-button", "AmbividBtn");
    var img = document.createElement('img');
    img.src = chrome.runtime.getURL("icon.png");
    img.height = CONFIG.BUTTON_ICON_SIZE;
    img.alt = "A";

    ambividBtn.appendChild(img);
    document.getElementsByClassName("ytp-right-controls")[0].append(ambividBtn);

    return ambividBtn;
}

// Get the first video element on the page.
function getVideo() {
    return document.getElementsByTagName("video")[0];
}

// Get the YouTube video player.
function getPlayer() {
    return document.getElementById("movie_player");
}

// Create the container that overlays the page.
function createContainer() {
    var container = document.createElement("div");
    container.id = "AmbividMainContainer";
    container.style.zIndex = zindex;
    document.body.appendChild(container);
    container.addEventListener("click", stopAmbividWithClickOn);
}

// Create the canvas and its container.
function createCanvas() {
    // The canvas container.
    var canvasContainer = document.createElement("div");
    document.getElementById("AmbividMainContainer").appendChild(canvasContainer);
    canvasContainer.id = "AmbividCanvasContainer";
    canvasContainer.style.zIndex = zindex + 1;

    // The canvas itself.
    var canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    document.getElementById("AmbividMainContainer").appendChild(canvas);
    canvas.id = "AmbividCanvas";

    // Clicking the canvas stops Ambivid.
    canvas.addEventListener("click", stopAmbividWithClickOn);
}

// Center the video on the screen and move it into its container.
function positionVideo() {
    // Position the video itself.
    player.className += " AmbividPlayer";
    document.getElementById("AmbividCanvasContainer").appendChild(player);
    player.style.zIndex = zindex + 1;
}

function scaleVideoBar() {
    document.getElementsByClassName("ytp-chrome-bottom")[0].style.width = CONFIG.CONTROL_BAR_WIDTH + "px";
}

// Restore the video to its original position.
function resetpositionVideo() {
    player.style.zIndex = 10;
    player.className = player.className.replace(" AmbividPlayer", "");
    // Move the player back into its original parent at the same child index.
    playerParent.insertBefore(player, playerParent.children[playerIndexInParent]);
}

// Remove the Ambivid container from the page.
function deleteContainer() {
    var container = document.getElementById("AmbividMainContainer");
    document.body.removeChild(container);
}

function reloadScrollBars() {
    document.documentElement.style.overflow = 'auto';
}

function unloadScrollBars() {
    document.documentElement.style.overflow = 'hidden';
}

// Interact with theater mode (required for the progress bar to work correctly).
function isTheaterMod() {
    return document.getElementById("player").classList.contains("ytp-large-width-mode");
}

function toggleTheaterMode() {
    document.getElementsByClassName("ytp-size-button ")[0].click();
}

function enterFullScreen() {
    if (!document.fullscreenElement) {
        document.getElementById('AmbividMainContainer').requestFullscreen();
    }
}

function exitFullScreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen();
    }
}

// Ambivid core
//------------------------------------------------------------
function Ambivid(video) {
    var canvasAmbivid = document.getElementById('AmbividCanvas');
    var ctxAmbivid = canvasAmbivid.getContext('2d');
    var animation;

    this.Start = function () {
        canvasAmbivid.setAttribute('width', video.videoWidth);
        canvasAmbivid.setAttribute('height', video.videoHeight);

        if (animation == null) {
            animation = window.setInterval(function () {
                if (!video.paused) {
                    ctxAmbivid.drawImage(video, 0, 0);
                }
            }, CONFIG.ANIMATION_INTERVAL);
            video.play();
        }
    };

    this.Stop = function () {
        window.clearInterval(animation);
        animation = null;
        ctxAmbivid.clearRect(0, 0, canvasAmbivid.width, canvasAmbivid.height);
        // Record whether the video was playing so playback can be restored later.
        videoPlaying = isVideoPlaying();
    };

    function isVideoPlaying() {
        return video.currentTime > 0 && !video.paused && !video.ended;
    }

    this.Pause = function () {
        window.clearInterval(animation);
        animation = null;
    };

    this.Resume = function () {
        animation = window.setInterval(function () {
            if (!video.paused) {
                ctxAmbivid.drawImage(video, 0, 0);
            }
        }, CONFIG.RESUME_INTERVAL);
    };

    this.IsRunning = function () {
        return animation != null;
    };
}