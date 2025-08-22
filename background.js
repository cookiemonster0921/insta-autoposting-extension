// Background service worker for the Chrome extension

//get cookies for instagram for authorisation
var cokies = chrome.cookies.getAll({
    "domain": "instagram.com"
}).then(result => {
   //join cookies into one string to put in cookie header
    var cookie = ''
  for (var i of result) {
      cookie += `${i.name}=${i.value};`
      if (i.name == "csrftoken") {
          var xtoken = i.value //set cross site request forgery token, needed for auth
      }
  }
  console.log(cookie)
  console.log(xtoken)
  var myHeaders = new Headers();
  //set header template for requests
  myHeaders.append("accept", "*/*");
  myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
  myHeaders.append("cache-control", "no-cache");
  myHeaders.append("user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36");
  myHeaders.append("x-csrftoken",xtoken);
  //myHeaders.append("x-fb-friendly-name", "IGDInboxTrayQuery");
  myHeaders.append("Cookie", cookie);
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");


  //get this list of data from localstorage (set from options page)
  let list = ["storywebhook", "storyinterval","storyimagewebhook", "storyimageinterval", "notewebhook", "noteinterval", 
    "noteinterval", "poststorywebhook", "poststoryinterval", "postnotewebhook", "postnoteinterval", "postpostwebhook",
    "postpostinterval", "errorwebhook", "storyvideowebhook"
  ]

//listener for when alarm set from options js is activated, we need this to 
chrome.alarms.onAlarm.addListener((alarm) => {
    //chrome.storage.onChanged.addListener(() => {
        chrome.storage.local.get(list, (result) => {
            let storyweb = result.storywebhook
            let storyint = result.storyinterval
            let storyimageweb = result.storyimagewebhook
            let storyvidweb = result.storyvideowebhook
            let storyimageint = result.storyimageinterval
            let noteweb = result.notewebhook
            let noteint = result.noteinterval
            let pstoryweb = result.poststorywebhook
            let pstoryint = result.poststoryinterval
            let pnoteweb = result.postnotewebhook
            let pnoteint = result.postnoteinterval
            let ppweb = result.postpostwebhook
            let ppint = result.postpostinterval
            let errweb = result.errorwebhook
            console.log(result)

        if (alarm.name == "storywebhook") {
          getStory(errweb).then((result) => {
            sendFileDiscord(JSON.stringify(result, null, 3), storyweb)
          })
        }
        if (alarm.name == "notewebhook") {
          getNotes(errweb).then((result) => {
            sendFileDiscord(JSON.stringify(result, null, 3), noteweb)
          })
        }
        if (alarm.name == "storyimagewebhook") {
          getStoryLinks(storyimageweb, storyvidweb, errweb)
        }
        if (alarm.name == "pstorywebhook") {
          getRandomImage().then(result => {
            postImage(result, errweb).then(res => {
              sendDiscord(res.media.image_versions2.candidates[0].url,pstoryweb)
            })
          })
        }
        if (alarm.name == "pnotewebhook") {
          //get quote, post it, send result to discord
          getQuote().then(quote => {
            postNote(quote, errweb).then((result) => {
              sendFileDiscord(JSON.stringify(result, null, 3), pnoteweb)
            })
          })
        }
        if (alarm.name == "ppwebhook") {
          spurious().then(result => {
            postPost(result, errweb).then(res => {
              sendDiscord(res.media.image_versions2.candidates[0].url,ppweb)
            })
            })
        }
        });
})

//write chrome runtime receive listener for send message defined in options js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  //get storage data
  chrome.storage.local.get(list, (result) => {
    let storyweb = result.storywebhook
    let storyimageweb = result.storyimagewebhook
    let storyvidweb = result.storyvideowebhook
    let storyimageint = result.storyimageinterval
    let noteweb = result.notewebhook
    let noteint = result.noteinterval
    let pstoryweb = result.poststorywebhook
    let pstoryint = result.poststoryinterval
    let pnoteweb = result.postnotewebhook
    let pnoteint = result.postnoteinterval
    let storyint = result.storyinterval
    let ppint = result.postpostinterval
    let ppweb = result.postpostwebhook
    let errweb = result.errorwebhook
    console.log(result)
    //depending on what the message received from options js, do this
    if (request.type == "runpstory") {
      getRandomImage().then(result => {
        postImage(result, errweb).then(res => {
          sendDiscord(res.media.image_versions2.candidates[0].url,pstoryweb)

        })
      })
    }
    if (request.type == "runpnote") {
      getQuote().then(quote => {
        postNote(quote, errweb).then((result) => {
          sendFileDiscord(JSON.stringify(result, null, 3), pnoteweb)
        })
      })
    }
    if (request.type == "runpp") {
      spurious().then(result => {
        postPost(result, errweb).then(res => {
          sendDiscord(res.media.image_versions2.candidates[0].url,ppweb)
        })
      })
    }
    if (request.type == "runstoryimg") {
      getStoryLinks(storyimageweb, storyvidweb, errweb)
      
    }
    if (request.type == "runstory") {
      getStory(errweb).then((result) => {
        sendFileDiscord(JSON.stringify(result, null, 3), storyweb)
      })
    }
    if (request.type == "runnote") {
      getNotes(errweb).then((result) => {
        sendFileDiscord(JSON.stringify(result, null, 3), noteweb)
      })
    }
  });
});
async function getNotes(errweb) {
  //get details of your and other people's insta notes.
  try {
    var myHeaders = new Headers();
    myHeaders.append("accept", "*/*");
    myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
    myHeaders.append("cache-control", "no-cache");
    myHeaders.append("user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36");
    myHeaders.append("x-csrftoken",xtoken);
    myHeaders.append("Cookie", cookie);
    myHeaders.append("Content-Type", "application/x-www-form-urlencoded");
    const urlencoded = new URLSearchParams();
    urlencoded.append("fb_api_req_friendly_name", "IGDInboxTrayQuery");
    urlencoded.append("variables", "{}");
    urlencoded.append("doc_id", "9851802148251968");
    
    const requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    };
    
    let response = await fetch("https://www.instagram.com/graphql/query", requestOptions)
    let result = await response.json()
    let arr = [];
    let list = result.data.response.inbox_tray_items;
    for (var x in list) {
      //parse through data to find out what is important and will be sent to discord
      let obj = {};
      obj.name = list[x].pog_info.pog_users[0].username;
      let createdate = new Date(list[x].note_dict.created_at*1000)
      obj.created = createdate.toUTCString()
      obj.text = list[x].note_dict.text;
      if (list[x].note_dict.note_style == 1) {
        obj.musictitle =
          list[
            x
          ].note_dict.note_response_info.music_note_response_info.music_info.music_asset_info.title;
        obj.artist =
          list[
            x
          ].note_dict.note_response_info.music_note_response_info.music_info.music_asset_info.display_artist;
        obj.starttimems =
          list[
            x
          ].note_dict.note_response_info.music_note_response_info.music_info.music_consumption_info.audio_asset_start_time_in_ms;
      }
      arr.push(obj);
    }
    return arr
  }
  catch (error) {
  console.log(error)
    //error handling
    let err = [
        {
            "title": "error in getNotes", 
            "color": 0xFF0000, 
            "description": error.message
        }
    ]
    //send discord embed for increased ui
    sendEmbedDiscord(err, errweb)
  }
}
async function sendFileDiscord(content, webhookUrl) {
  //send file to discord, increased user experience, less clutter
  try {
    const fileBlob = new Blob([content], { type: 'application/json' });  
    // Step 2: Construct FormData for file upload
    const formData = new FormData();
    formData.append("file", fileBlob, "data.json");
          // Step 3: Send to Discord webhook
    const res = await fetch(webhookUrl, {
      method: "POST",
      body: formData
    });  
    if (!res.ok) {
      throw new Error(`Failed to send file: ${res.statusText}`);
    }  
    console.log("✅ File sent to Discord successfully!");
  }
  catch (err) {
    console.error("❌ Error sending file to Discord:", err);
  }
}

async function sendDiscord(content, webhookUrl) {    
  //send raw data to discord
  const formData = new FormData();
  formData.append("content", content);
  // Step 3: Send to Discord webhook
  const res = await fetch(webhookUrl, {
    method: "POST",
    body: formData
  });
}

async function postNote(note, errweb) {
  //post note on instagram
  try {
    const urlencoded = new URLSearchParams();
    //var text = "skibisiffs"
    urlencoded.append("fb_api_req_friendly_name", "usePolarisCreateInboxTrayItemSubmitMutation");
    //details for note
    urlencoded.append("variables", `{"input":{"client_mutation_id":"1","actor_id":"","additional_params":{"note_create_params":{"note_style":0,"text":"${note}"}},"audience":0,"inbox_tray_item_type":"note"}}`);
    urlencoded.append("server_timestamps", "true");
    urlencoded.append("doc_id", "24301890186064181");

    const requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    }; 

    let response = await fetch("https://www.instagram.com/graphql/query", requestOptions)
    return await response.json()
  }
  catch (error) {
    //error handling
    console.log(error)
    let err = [
      {
        "title": "error in postNote", 
        "color": 0xFF0000, 
        "description": error.message
      }
    ]
    sendEmbedDiscord(err, errweb)
  }
}

async function getStory(errweb) {
  //get story data eg when people posted timestamp
  try {
    const urlencoded = new URLSearchParams();
    urlencoded.append("fb_api_req_friendly_name", "PolarisStoriesV3TrayContainerQuery");
    urlencoded.append("variables", "{\"data\":{\"is_following_feed\":false}}");
    urlencoded.append("doc_id", "9935000046557399");

    const requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    };

    let response = await fetch("https://www.instagram.com/graphql/query", requestOptions)
    let result = await response.json()
    let dict = result.data.xdt_api__v1__feed__reels_tray
    let data = [];
    for (var x = 0; x < dict.tray.length; x++) {
      let person = {};
      person.closefriend = dict.tray[x].has_besties_media
      person.username = dict.tray[x].user.username;
      //convert timestamp to readable date
      let expiredate = new Date(dict.tray[x].expiring_at*1000)
      let latestreeldate = new Date(dict.tray[x].latest_reel_media*1000)
      person.expire = expiredate.toUTCString()
      person.latestreel = latestreeldate.toUTCString()
      person.count = dict.tray[x].media_count;
      person.video = dict.tray[x].has_video;
      person.duration = dict.tray[x].story_duration_secs;
      person.position = dict.tray[x].ranked_position;
      data.push(person);
    }
    return data 
  }
  catch (error) {
    //error handling
    console.log(error)
    let err = [
      {
        "title": "error in getStory", 
        "color": 0xFF0000, 
        "description": error.message
      }
    ]
    sendEmbedDiscord(err, errweb)
  }  
}

async function spurious() {
    //get picture from spurious correlation
    const requestOptions = {
      method: "GET",
      redirect: "follow"
    };
    let response = await fetch("https://tylervigen.com/spurious/random", requestOptions)
    let x = response.url.split(
      "https://tylervigen.com/spurious/correlation/"
    );
    //get actual image url for fetching image data
    var newurl = "https://tylervigen.com/spurious/correlation/image/" + x[1] + ".png";
    console.log(newurl)
    return newurl
}
  
async function postImage(imgurl, errweb) {
    //post story
    try {
      let requestOption = {
        method: "GET",
        redirect: "follow"
      };    
      let pic = await fetch(imgurl, requestOption)
      let picdata = await pic.arrayBuffer()
      var myHeaders = new Headers();
      let time = Date.now()
      myHeaders.append("accept-encoding", "gzip, deflate, br, zstd");
      myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
      myHeaders.append("cache-control", "no-cache");
      myHeaders.append("content-type", "image/png");
      myHeaders.append("cookie", cookie);
      myHeaders.append("offset", "0")
      myHeaders.append("origin", "https://www.instagram.com");
      myHeaders.append("user-agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1");
      myHeaders.append("x-entity-name", `fb_uploader_${time}`);
      myHeaders.append("x-entity-type", "image/png");
      myHeaders.append("x-instagram-rupload-params", `{"media_type":1, "upload_id":"${time}", "upload_media_height":2532,"upload_media_width":1170}`);
      myHeaders.append("x-asbd-id", "359341");
      //calculate picture length
      myHeaders.append("x-entity-length", `${picdata.byteLength}`);
      myHeaders.append("x-ig-app-id", "1217981644879628");
      myHeaders.append("x-instagram-ajax", "1024308050");
      myHeaders.append("accept", "*/*");
      const blob = new Blob([picdata], { type: 'image/jpeg' })
      const file = new File([blob], "image.jpg", { type: 'image/jpeg' });

      var requestOptions = {
        //mode: "no-cors",
        headers: myHeaders,
        redirect: "follow",
        method: "POST",
        body: picdata
      };
    
      let response = await fetch(`https://i.instagram.com/rupload_igphoto/fb_uploader_${time}`, requestOptions)
      let result =  await response.json()
      let upload = result.upload_id
      var myHeaders = new Headers();
      myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
      myHeaders.append("cache-control", "no-cache");
      myHeaders.append("content-type", "application/x-www-form-urlencoded");
      myHeaders.append("origin", "https://www.instagram.com");
      myHeaders.append("user-agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1");
      myHeaders.append("x-csrftoken", xtoken);
      myHeaders.append("Cookie", cookie)
      
      myHeaders.append("accept", "*/*");
      const urlencoded = new URLSearchParams();
      urlencoded.append("upload_id", `${upload}`);
      urlencoded.append("caption", "");
      var requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: urlencoded,
        redirect: "follow"
      };
      let r = await fetch("https://www.instagram.com/api/v1/web/create/configure_to_story/", requestOptions)
      return await r.json()
    }
    catch (error) {
      console.log(error)
      let err = [
        {
          "title": "error in postStory", 
          "color": 0xFF0000, 
          "description": error.message
        }
      ]
      sendEmbedDiscord(err, errweb)
    }
}

async function postPost(imgurl, errweb) {
  //post post on insta
  try {
    let requestOption = {
      method: "GET",
      redirect: "follow"
    };  
    let pic = await fetch(imgurl, requestOption)
    let picdata = await pic.arrayBuffer()
    var myHeaders = new Headers();
    let time = Date.now()
    myHeaders.append("accept", "*/*");
    myHeaders.append("accept-encoding", "gzip, deflate, br, zstd");
    myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
    myHeaders.append("cache-control", "no-cache");
    myHeaders.append("content-type", "image/png");
    myHeaders.append("cookie", cookie);
    myHeaders.append("offset", "0")
    myHeaders.append("origin", "https://www.instagram.com");
    myHeaders.append("user-agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1");
    myHeaders.append("x-entity-name", `fb_uploader_${time}`);
    myHeaders.append("x-entity-type", "image/png");
    myHeaders.append("x-instagram-rupload-params", `{"media_type":1, "upload_id":"${time}", "upload_media_height":1170,"upload_media_width":1170}`);
    myHeaders.append("x-asbd-id", "359341");
    myHeaders.append("x-entity-length", `${picdata.byteLength}`);
    myHeaders.append("x-ig-app-id", "1217981644879628");
    myHeaders.append("x-instagram-ajax", "1024308050");

    var requestOptions = {
      method: "POST",
      headers: myHeaders,
      redirect: "follow",
      body: picdata
    };
    let response = await fetch(`https://i.instagram.com/rupload_igphoto/fb_uploader_${time}`, requestOptions)
    let result =  await response.json()
    let upload = result.upload_id


    myHeaders = new Headers();
    myHeaders.append("accept", "*/*");
    myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
    myHeaders.append("cache-control", "no-cache");
    myHeaders.append("content-type", "application/x-www-form-urlencoded");
    myHeaders.append("origin", "https://www.instagram.com");
    myHeaders.append("pragma", "no-cache");
    myHeaders.append("priority", "u=1, i");
    myHeaders.append("referer", "https://www.instagram.com/");
    myHeaders.append("user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36");
    myHeaders.append("x-csrftoken", xtoken);
    //myHeaders.append("x-requested-with", "XMLHttpRequest");
    //myHeaders.append("x-web-session-id", "2ovb31:iklsxj:lnjaof");
    myHeaders.append("Cookie",cookie);
    myHeaders.append("x-ig-app-id", "936619743392459");
    myHeaders.append("x-ig-www-claim", "hmac.AR2Bt4B13YYMf8BE7ObvNdojIw0T1m-qTGQR-XKW1EBZD8kK");
    myHeaders.append("x-instagram-ajax", "1024339754");
    myHeaders.append("x-requested-with", "XMLHttpRequest");
    myHeaders.append("x-web-session-id", "2ovb31:iklsxj:lnjaof");
    myHeaders.append("x-asbd-id", "359341");

    let urlencoded = new URLSearchParams();
    urlencoded.append("archive_only", "false");
    urlencoded.append("caption", "");
    urlencoded.append("clips_share_preview_to_feed", "1");
    urlencoded.append("custom_accessibility_caption", "");
    urlencoded.append("disable_comments", "0");
    urlencoded.append("disable_oa_reuse", "false");
    urlencoded.append("igtv_share_preview_to_feed", "1");
    urlencoded.append("is_meta_only_post", "0");
    urlencoded.append("is_unified_video", "1");
    urlencoded.append("like_and_view_counts_disabled", "0");
    urlencoded.append("media_share_flow", "creation_flow");
    urlencoded.append("share_to_facebook", "");
    urlencoded.append("share_to_fb_destination_type", "USER");
    urlencoded.append("source_type", "library");
    urlencoded.append("upload_id", `${upload}`);
    urlencoded.append("video_subtitles_enabled", "0");
    urlencoded.append("jazoest", "22741");

    let requestdata = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    };

    let r = await fetch("https://www.instagram.com/api/v1/media/configure/", requestdata)
    return await r.json()
  }
  catch (error) {
    console.log(error)
    let err = [
      {
        "title": "error in postPost", 
        "color": 0xFF0000, 
        "description": error.message
      }
    ]
    sendEmbedDiscord(err, errweb)
  }
}

async function getRandomImage() {
    let url = "https://picsum.photos/1170/2532";
    let random = Math.floor(Math.random() * 20) + 1;
    if (random % 4 == 0) {
      url += "?grayscale";
    } 
    else if (random % 6 == 0) {
      url += "?blur";
    }
    let resp = await fetch(url, {
      body: null,
      method: "GET",
      redirect: "follow",
      follow: 10,
    })
    return await resp.url
}

async function getQuote() {
    const requestOptions = {
      method: "GET",
      redirect: "follow"
    };  
    let result = await fetch("https://zenquotes.io/api/random", requestOptions)
    let response = await result.json()
    console.log(response)
    let quote = response[0].q + " -- " + response[0].a;
    return String(quote);
}

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
function splitIntoChunks(array, chunkSize = 10) {
  const result = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    result.push(array.slice(i, i + chunkSize));
  }
  return result;
}
  
async function sendEmbedDiscord(json, url) {
  const raw = JSON.stringify({
    "embeds": json
  });

  const requestOptions = {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: raw,
    redirect: "follow"
  };

  let r = await fetch(url, requestOptions)
  console.log(await r.json())
}

async function getStoryLinks(imgwebhook, vidwebhook, errweb) {
  //get img and video links 
  try {
    myHeaders = new Headers();
    myHeaders.append("accept", "*/*");
    myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
    myHeaders.append("cache-control", "no-cache");
    myHeaders.append("user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36");
    myHeaders.append("x-csrftoken",xtoken);
    myHeaders.append("Cookie", cookie);
    myHeaders.append("Content-Type", "application/x-www-form-urlencoded");
    let urlencoded = new URLSearchParams();
    urlencoded.append("fb_api_req_friendly_name", "PolarisStoriesV3TrayContainerQuery");
    urlencoded.append("variables", "{\"data\":{\"is_following_feed\":false}}");
    urlencoded.append("doc_id", "9935000046557399");

    let requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    };
    //get ids of people's stories
    let response = await fetch("https://www.instagram.com/graphql/query", requestOptions)
    let result = await response.json()
    let dict = result.data.xdt_api__v1__feed__reels_tray
    let data = {};
    for (story of dict.tray) {
      data[story.user.username] = story.id
    }

    myHeaders = new Headers();
    myHeaders.append("accept", "*/*");
    myHeaders.append("accept-language", "en-GB,en-US;q=0.9,en;q=0.8");
    myHeaders.append("cache-control", "no-cache");
    myHeaders.append("content-type", "application/x-www-form-urlencoded");
    myHeaders.append("origin", "https://www.instagram.com");
    myHeaders.append("referer", "https://www.instagram.com/stories/");
    myHeaders.append("user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36");
    myHeaders.append("x-csrftoken", xtoken);
    myHeaders.append("Cookie", cookie);
    urlencoded = new URLSearchParams();
    let params = {
      "before": null,
      "first": Object.values(data).length,
      "initial_reel_id": Object.values(data)[0],
      "is_highlight": false,
      "last": null,
      "reel_ids": Object.values(data)
    }
    urlencoded.append("fb_api_caller_class", "RelayModern");
    urlencoded.append("fb_api_req_friendly_name", "PolarisStoriesV3ReelPageGalleryPaginationQuery");
    urlencoded.append("variables", JSON.stringify(params));
    urlencoded.append("server_timestamps", "true");
    urlencoded.append("doc_id", "23964863656534760");

    requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: urlencoded,
      redirect: "follow"
    };
    //get links based on story ids
    response = await fetch("https://www.instagram.com/graphql/query", requestOptions)
    result = await response.json()
    let videolist = []
    let imgs = {}
    for (var d of result.data.xdt_api__v1__feed__reels_media__connection.edges) {
      let username = d.node.user.username
      for (var i of d.node.items) {
        if (i.video_versions)    {
          //console.log(i.video_versions[0].url)
          videolist.push(i.video_versions[0].url)
        }
        imgs[i.image_versions2.candidates[0].url] = username
      }
    }
    //console.log(videolist)
    //console.log(imgs)
    let embeds = []
    for (var [key, value] of Object.entries(imgs)) {
      let embed = {}
      embed.title = value
      let imgobj = {}
      //console.log(key)
      imgobj.url = String(key)
      embed.image = imgobj
      embed.color = 65484
      embeds.push(embed)
    }
    console.log(embeds)
    let chunks = splitIntoChunks(embeds) //split into group of 10 as max embed in message is 10
    for (var x of chunks) {
      sendEmbedDiscord(x, imgwebhook)
      await sleep(2000)
    }
    for (i of videolist) {
        sendDiscord(i, vidwebhook)
        await sleep(2000) //make sure to not get rate limited, wait before execution
    }
  }
  catch (error) {
    console.log(error)
    let err = [
      {
        "title": "error in getStoryLinks", 
        "color": 0xFF0000, 
        "description": error.message
      }
    ]
    sendEmbedDiscord(err, errweb)
  }
}
})