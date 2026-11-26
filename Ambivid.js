// THIS IS INIT
//------------------------------------------------------------
var video; // Represent the 1st video tag in a page
var ambivid; //Will represent the core of Ambivid annimation
var videoPlaying;
var player, playerParent, playerIndexInParent;
var zindex = 1999999999 + 1;


window.addEventListener("yt-navigate-finish", function (event) {
    if (window.location.href.indexOf("/watch") != -1) {
        if (!document.getElementById("AmbividBtn")) {

            //ajoute le btn sur le player
            createBtn().addEventListener('click', function () {
                StartAmbivid();
            });

            //si on clique sur le plein ecran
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

//// Messages from the extention popup, defines if Ambivid starts or stop
////------------------------------------------------------------
//chrome.runtime.onMessage.addListener(
//    function (request, sender, sendResponse) {
//        if (request.message == "StartAmbivid") {
//            StartAmbivid();
//        } else if (request.message == "StopAmbivid") {
//            StopAmbivid();
//        }
//    }
//);

// Start and Stop Methode
//------------------------------------------------------------
function StartAmbivid() {
    // If ambivid doesnt already exist we can proceed to initialization
    if (ambivid == null && window.location.href.indexOf("watch") > -1) {
        video = getVideo();

        // THIS IS CORE
        //------------------------------------------------------------
        if (video != null) {
            player = getPlayer(); // Represent the video player
            playerParent = player.parentNode;
            playerIndexInParent = Array.prototype.indexOf.call(playerParent.childNodes, player);

            if (!isTheaterMod()) {
                toggleTheaterMode();
            }

            createContainer();
            createCanvas();
            positionVideo();
            toggleFullScreen();

            ambivid = new Ambivid(video);
            ambivid.Start();

            unloadScrollBars();
            //});
        } else {
            alert("There is no HTML5 video on this page");
        }
    }
}

function StopAmbivid() {
    if (ambivid != null && ambivid.IsRunning()) {
        ambivid.Stop();
        toggleFullScreen();
        toggleTheaterMode();
        resetpositionVideo();
        deleteContainer();
        reloadScrollBars();
        ambivid = null;
        //Don't stop the video if she was running  
        if (videoPlaying) video.play();
    }
}



document.onkeydown = function (evt) {
    evt = evt || window.event;
    if (evt.keyCode == 27) {
        StopAmbivid();
    }
};

//Si clique sur suivant / précédent
window.onpopstate = function () {
    StopAmbivid();
}

// Stop Ambivid with click on the element whitout propagation
function stopAmbividWithClickOn(e) {
    if (e.target === this) {
        StopAmbivid();
    }
}


//THIS IS FUNCTIONS
//------------------------------------------------------------
function createBtn() {
    var ambividBtn = document.createElement('button');
    ambividBtn.id = "AmbividBtn"
    ambividBtn.title = "Start Ambivid";
    ambividBtn.classList.add("ytp-button", "AmbividBtn");
    var img = document.createElement('img');
    img.src = chrome.extension.getURL("icon.png") || browser.extension.getURL("/icon.png");
    img.height = 18;
    img.alt = "A";

    ambividBtn.appendChild(img);
    document.getElementsByClassName("ytp-right-controls")[0].append(ambividBtn);

    return ambividBtn;
}

// Get the firstVideoOnThePage
function getVideo() {
    return document.getElementsByTagName("video")[0];
}

// Get the video player on the page depending on the website
function getPlayer() {
    return document.getElementById("movie_player");
}

// Create the main container over the page
function createContainer() {
    var container = document.createElement("div");
    container.id = "AmbividMainContainer";
    container.style.zIndex = zindex;
    document.body.appendChild(container);
    container.addEventListener("click", stopAmbividWithClickOn);
}

// Create the canvas and his container
function createCanvas() {
    //The Canvas container
    var canvasContainer = document.createElement("div");
    document.getElementById("AmbividMainContainer").appendChild(canvasContainer);
    canvasContainer.id = "AmbividCanvasContainer";
    canvasContainer.style.zIndex = zindex + 1;

    //The Canvas himself
    var canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    document.getElementById("AmbividMainContainer").appendChild(canvas);
    canvas.id = "AmbividCanvas";
    //canvasContainer.style.zIndex = zindex + 1;

    //Click on the canvas container stop Ambivid
    canvas.addEventListener("click", stopAmbividWithClickOn);
}

// Put the video in the middle of the screen AND Create his container
function positionVideo() {
    //Position the video itself
    player.className += " AmbividPlayer";
    document.getElementById("AmbividCanvasContainer").appendChild(player);
    player.style.zIndex = zindex + 1;
}

function scaleVideoBar() {
    document.getElementsByClassName("ytp-chrome-bottom")[0].style.width = "1114px";
}

// Put back the video to his original position
function resetpositionVideo() {
    player.style.zIndex = 10;
    player.className = player.className.replace(" AmbividPlayer", "");
    //Deplace player dans son parent original à son même index de child
    playerParent.insertBefore(player, playerParent.children[playerIndexInParent]);
}

// Create the main container over the page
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

//Interract with Theater Mod (!!!Theader Mod is required so the progress bar can work correctly!!!)
function isTheaterMod() {
    //Old ytbe
    //return document.getElementById("page").classList.contains("watch-stage-mode");
    return document.getElementById("player").classList.contains("ytp-large-width-mode");

}

function toggleTheaterMode() {
    document.getElementsByClassName("ytp-size-button ")[0].click();
}

function toggleFullScreen() {
    if (!document.fullscreenElement) {
        document.getElementById('AmbividMainContainer').requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// document.addEventListener('fullscreenchange', (event) => {
//     if (document.fullscreenElement) {
//         console.log(`Element entered full-screen mode.`);
//         console.log(document.fullscreenElement);
//     }
// });

//AMBIVID CORE
//------------------------------------------------------------
function Ambivid(video) {
    var canvasAmbivid = document.getElementById('AmbividCanvas');
    var ctxAmbivid = canvasAmbivid.getContext('2d');
    var annimation;

    this.Start = function () {
        canvasAmbivid.setAttribute('width', video.videoWidth);
        canvasAmbivid.setAttribute('height', video.videoHeight);

        if (annimation == null) {
            annimation = window.setInterval(function () {
                if (!video.paused) {
                    ctxAmbivid.drawImage(video, 0, 0);
                }
            }, 40);
            video.play();
        }
    }

    this.Stop = function () {
        window.clearInterval(annimation);
        annimation = null;
        ctxAmbivid.clearRect(0, 0, canvasAmbivid.width, canvasAmbivid.height);
        //Define if the video is playing to reset the state later
        videoPlaying = isVideoPlaying();
    }

    function isVideoPlaying() {
        return video.currentTime > 0 && !video.paused && !video.ended;
    }

    this.Pause = function () {
        window.clearInterval(annimation);
        annimation = null;
    }

    this.Resume = function () {
        annimation = window.setInterval(function () {
            if (!video.paused) {
                ctxAmbivid.drawImage(video, 0, 0);
            }
        }, 30);
    }

    this.IsRunning = function () {
        return annimation != null;
    }
}