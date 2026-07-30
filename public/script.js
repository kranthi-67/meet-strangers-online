// =========================
// Connect to Socket.IO
// =========================

const socket = io();

// =========================
// HTML Elements
// =========================

const home = document.getElementById("home");
const loading = document.getElementById("loading");
const chat = document.getElementById("chat");

const startBtn = document.getElementById("startBtn");

const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const genderInput = document.getElementById("gender");

const error = document.getElementById("error");

const messages = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");

const sendBtn = document.getElementById("sendBtn");

const nextBtn = document.getElementById("nextBtn");
const leaveBtn = document.getElementById("leaveBtn");

const chatWith = document.getElementById("chatWith");
const onlineCount = document.getElementById("onlineCount");

// =========================
// User Data
// =========================

let myData = {};
let partner = null;

// =========================
// Show Error
// =========================

function showError(text){

    error.style.display = "block";
    error.innerHTML = "⚠ " + text;

}

// =========================
// Start Chat
// =========================

startBtn.onclick = () => {

    error.style.display = "none";

    const name = nameInput.value.trim();
    const age = parseInt(ageInput.value);
    const gender = genderInput.value;

    if(name===""){
        return showError("Enter your name.");
    }

    if(isNaN(age)){
        return showError("Enter your age.");
    }

    if(age<13){
        return showError("You must be at least 13.");
    }

    if(gender===""){
        return showError("Select your gender.");
    }

    myData={
        name,
        age,
        gender
    };

    home.style.display="none";
    loading.style.display="block";

    socket.emit("joinChat",myData);

};

// =========================
// Waiting
// =========================

socket.on("waiting",()=>{

    loading.style.display="block";

});

// =========================
// Online Users
// =========================

socket.on("onlineCount",(count)=>{

    onlineCount.innerHTML="🟢 "+count+" users online";

});

// =========================
// Matched
// =========================

socket.on("matched",(data)=>{

    partner=data.partner;

    loading.style.display="none";

    chat.style.display="block";

    chatWith.innerHTML=
    "💬 Chatting with "+
    partner.name;

    messages.innerHTML="";

    addSystemMessage("You are now connected.");

});

// =========================
// Receive Message
// =========================

socket.on("receiveMessage",(data)=>{

    addMessage(data.sender,data.message,false);

});

// =========================
// Partner Left
// =========================

socket.on("partnerLeft",()=>{

    chat.style.display="none";

    loading.style.display="block";

    messages.innerHTML="";

    addSystemMessage("Partner disconnected.");

});

// =========================
// Send Button
// =========================

sendBtn.onclick=sendMessage;

messageInput.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){

        sendMessage();

    }

});

function sendMessage(){

    const msg=messageInput.value.trim();

    if(msg==="") return;

    addMessage("You",msg,true);

    socket.emit("sendMessage",msg);

    messageInput.value="";

}

// =========================
// Next Stranger
// =========================

nextBtn.onclick=()=>{

    messages.innerHTML="";

    chat.style.display="none";

    loading.style.display="block";

    socket.emit("nextStranger");

};

// =========================
// Leave
// =========================

leaveBtn.onclick=()=>{

    location.reload();

};

// =========================
// Message Bubble
// =========================

function addMessage(sender,message,isMine){

    const div=document.createElement("div");

    div.className=
    "message "+
    (isMine?"you":"stranger");

    div.innerHTML=
    "<b>"+sender+":</b> "+message;

    messages.appendChild(div);

    messages.scrollTop=messages.scrollHeight;

}

// =========================
// System Message
// =========================

function addSystemMessage(message){

    const div=document.createElement("div");

    div.className="message system";

    div.innerHTML=message;

    messages.appendChild(div);

}