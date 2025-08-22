let save = document.getElementById("saveBtn")
//getting variables for reference in code
let storyweb = document.getElementById("storywebhook")
let storyint = document.getElementById("storyinterval")
//we need this to programatically edit values in the options page and get values from the page to save it
let storyimageweb = document.getElementById("storyimagewebhook")
let storyvidweb = document.getElementById("storyvideowebhook")
let storyimageint = document.getElementById("storyimageinterval")

//webhooks and intervals values defined by user

let noteweb = document.getElementById("notewebhook")
let noteint = document.getElementById("noteinterval")
let pstoryweb = document.getElementById("poststorywebhook")
let pstoryint = document.getElementById("poststoryinterval")
let pnoteweb = document.getElementById("postnotewebhook")
let pnoteint = document.getElementById("postnoteinterval")
let ppweb = document.getElementById("postpostwebhook")
let ppint = document.getElementById("postpostinterval")

//boolean for if function is on

let storyon = document.getElementById("storyon")
let storyimgon = document.getElementById("storyimgon")
let noteon = document.getElementById("noteon")
let pstoryon = document.getElementById("pstoryon")
let pnoteon = document.getElementById("pnoteon")
let ppon = document.getElementById("ppon")

//run now functions

let runstorydata = document.getElementById("runstorydata")
let runstoryimg = document.getElementById("runstoryimg")
let runnote = document.getElementById("runnote")
let runpstory = document.getElementById("runpstory")
let runpnote = document.getElementById("runpnote")
let runpp = document.getElementById("runpp")

//error webhook
let errweb = document.getElementById("errorwebhook")

let list = ["storywebhook", "storyinterval","storyimagewebhook", "storyimageinterval", "notewebhook", "noteinterval", 
"noteinterval", "poststorywebhook", "poststoryinterval", "postnotewebhook", "postnoteinterval", "postpostwebhook",
"postpostinterval", "errorwebhook"
,"storyon", "storyimgon", "noteon", "pstoryon", "pnoteon", "ppon", "storyvideowebhook"
]
//get saved data from localstorage to put into the options html so the user can see their past choices and edit accordingly
chrome.storage.local.get(list, (result) => {
    storyweb.value = result.storywebhook  ?? ''
    storyint.value = result.storyinterval ?? '';
    storyimageweb.value = result.storyimagewebhook  ?? ''
    storyvidweb.value = result.storyvideowebhook  ?? ''
    storyimageint.value = result.storyimageinterval ?? '';
    noteweb.value = result.notewebhook ?? '';
    noteint.value = result.noteinterval ?? '';
    pstoryweb.value = result.poststorywebhook ?? '';
    pstoryint.value = result.poststoryinterval ?? '';
    pnoteweb.value = result.postnotewebhook ?? '';
    pnoteint.value = result.postnoteinterval ?? '';
    ppweb.value = result.postpostwebhook ?? '';
    ppint.value = result.postpostinterval ?? '';
    errweb.value = result.errorwebhook ?? '';

    storyon.checked = result.storyon ?? '';
    storyimgon.checked = result.storyimgon ?? '';
    noteon.checked = result.noteon ?? '';
    pstoryon.checked = result.pstoryon ?? '';
    pnoteon.checked = result.pnoteon ?? '';
    ppon.checked = result.ppon ?? '';

//get alarm data to tell user when next execution will be for each function
    chrome.alarms.getAll().then(alarms => {
        for (alarm of alarms) {
            let id  = String(alarm.name) + "next"
            let timestamp = new Date(alarm.scheduledTime)
            let tstampstring = timestamp.toUTCString()
            document.getElementById(id).textContent = tstampstring
        }
    })
});

function validateAndSanitizeUrl(input) {
  // 1) Quick reject anything not starting with http:// or https://
  const regex = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
  if (!regex.test(input)) {
    return null;
  }

  let url;
  try {
    // 2) Parse it—this will throw if it's not a well‑formed URL
    url = new URL(input);
  } catch {
    return null;
  }

  // 3) Rebuild it piece by piece, URI‑encoding path/query/hash
  const protocol = url.protocol;              // e.g. "https:"
  const host     = url.host;                  // e.g. "example.com:8080"
  const pathname = url.pathname
                       .split('/')
                       .map(encodeURIComponent)
                       .join('/');
  const search   = url.search
                       .replace(/</g, '%3C')
                       .replace(/>/g, '%3E');
  const hash     = url.hash
                       .replace(/</g, '%3C')
                       .replace(/>/g, '%3E');

  return `${protocol}//${host}${pathname}${search}${hash}`;
}

save.addEventListener("click", () => {
    let data = {}

    //save edit data to localstorage for background js to see
     //save edit data to localstorage for background js to see
    data["storywebhook"] = validateAndSanitizeUrl(storyweb.value)
    data["storyinterval"] = storyint.value
    data["storyimagewebhook"] = validateAndSanitizeUrl(storyimageweb.value)
    data["storyvideowebhook"] = validateAndSanitizeUrl(storyvidweb.value)
    data["storyimageinterval"]  = storyimageint.value
    data["notewebhook"] = validateAndSanitizeUrl(noteweb.value)
    data["noteinterval"] = noteint.value
    data["poststorywebhook"] = validateAndSanitizeUrl(pstoryweb.value)
    data["poststoryinterval"] = pstoryint.value
    data["postnotewebhook"] = validateAndSanitizeUrl(pnoteweb.value)
    data["postnoteinterval"] = pnoteint.value
    data["postpostwebhook"] = validateAndSanitizeUrl(ppweb.value)
    data["postpostinterval"] = ppint.value

    data["storyon"] = storyon.checked
    data["storyimgon"] = storyimgon.checked
    data["noteon"] = noteon.checked
    data["pnoteon"] = pnoteon.checked
    data["pstoryon"] = pstoryon.checked
    data["ppon"] = ppon.checked

    data["errorwebhook"] = validateAndSanitizeUrl(errweb.value)
    chrome.storage.local.set(data, () => {
        console.log("Data saved!");
        alert("Your data has been saved")
        //check if user wants each alarm on or off , create and delete alarm accordingly
        //eg is function to post images every 60 minutes on or off
        if (storyon.checked) {
            chrome.alarms.create("storywebhook", {
                periodInMinutes:   parseInt(storyint.value)      
            });
        }
        if (!storyon.checked) {
            chrome.alarms.clear("storywebhook");
        }
       //
        if (storyimgon.checked) {
            chrome.alarms.create("storyimagewebhook", {
                periodInMinutes:   parseInt(storyimageint.value)      
            });
        }
        if (!storyimgon.checked) {
                chrome.alarms.clear("storyimagewebhook");
            }
        //
        if (noteon.checked) {
            chrome.alarms.create("notewebhook", {
                periodInMinutes:   parseInt(noteint.value)      
            });
        }
        if (!noteon.checked) {
            chrome.alarms.clear("notewebhook");
        }
        //
        if (pstoryon.checked) {
            chrome.alarms.create("pstorywebhook", {
                periodInMinutes:   parseInt(pstoryint.value)      
            });
        }
        if (!pstoryon.checked) {
            chrome.alarms.clear("pstorywebhook");
        }

        if (pnoteon.checked) {
            chrome.alarms.create("pnotewebhook", {
                periodInMinutes:   parseInt(pnoteint.value)      
            });
        }
        if (!pnoteon.checked) {
            chrome.alarms.clear("pnotewebhook");
        }

        if (ppon.checked) {
            chrome.alarms.create("ppwebhook", {
                periodInMinutes:   parseInt(ppint.value)      
            });
        }
        if (!ppon.checked) {
            chrome.alarms.clear("ppwebhook");
        }
    });
})
//listeners to check if run one off functions is clicked.
runstorydata.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runstory"});
        alert("command clicked")

})
runstoryimg.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runstoryimg"});
        alert("command clicked")

})
runnote.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runnote"});
        alert("command clicked")

})

runpnote.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runpnote"});
        alert("command clicked")

})

runpstory.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runpstory"})
        alert("command clicked")

})
runpp.addEventListener("click", () => {
    chrome.runtime.sendMessage({type: "runpp"});
        alert("command clicked")

})
