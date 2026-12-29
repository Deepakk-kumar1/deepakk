// ============================
// LOGIN SYSTEM
// ============================

const ABHI = "SGE_ADMIN";
const NANDINI = "12345";

function login(){

  const username =
  document.getElementById("username")
  .value;

  const password =
  document.getElementById("password")
  .value;

  if(
    username === ABHI &&
    password === NANDINI
  ){

    document
    .getElementById("loginScreen")
    .style.display = "none";

  }
  else{

    alert("Wrong Username or Password");

  }

}

// ============================
// ADMIN PANEL
// ============================

function toggleAdminPanel(){

  const panel =
  document.getElementById("adminPanel");

  if(panel.style.display === "block"){

    panel.style.display = "none";

  }
  else{

    panel.style.display = "block";

  }

}


// ============================
// GOOGLE SHEET CONFIG
// ============================

const DEFAULT_SHEET_ID =
"18_MFqkJYBd-ncG4d1RD6M2ZFCqlbaWeU";

const SHEETS = [

  "Ayushman",
  "CMPM Fund",
  "Aashadhya",
  "PDDU",
  "BPL"

];

let allData = [];


// ============================
// LOGOUT SYSTEM
// ============================

function logout() {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (confirmLogout) {

        sessionStorage.removeItem("isLoggedIn");

        document.getElementById("loginScreen")
            .style.display = "flex";

        document.getElementById("adminPanel")
            .style.display = "none";

        document.getElementById("username").value = "";
        document.getElementById("password").value = "";

    }
}

// ============================
// LOAD DATA
// ============================

async function loadData(){

  try{

    allData = [];

    const activeSheetID =
    localStorage.getItem("google_sheet_id")
    || DEFAULT_SHEET_ID;

    for(const sheetName of SHEETS){

      try{

        const csvURL =
        `https://docs.google.com/spreadsheets/d/${activeSheetID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;

        const response =
        await fetch(csvURL);

        const csvText =
        await response.text();

        const rows =
        csvText.split("\n");

        const headers = rows[0].split(",").map(h =>
    h.trim().replace(/^"|"$/g, "")
);

        for(let i=1; i<rows.length; i++){

          const values = rows[i].split(",").map(v =>
    v.trim().replace(/^"|"$/g, "")
);

          let rowData = {};

          headers.forEach((header,index)=>{

            rowData[header.trim()] =
            values[index];

          });

          rowData._sheet = sheetName;

          allData.push(rowData);

        }

      }
      catch(sheetError){

        console.log(sheetError);

      }

    }

    document
    .getElementById("status")
    .innerText =
    `Data Fetched Successfully | Patients: ${allData.length}`;

  }

  catch(error){

    console.error(error);

    document
    .getElementById("status")
    .innerText =
    "Error Loading Data";

  }

}


// ============================
// SEARCH FUNCTION
// ============================

function searchData(){

  const query =
  document
  .getElementById("searchInput")
  .value
  .toLowerCase()
  .trim();

  const results =
  document.getElementById("results");

  results.innerHTML = "";

  if(!query){

    results.innerHTML =
    `<div class="no-result">
      You can search for patient details here.
    </div>`;

    return;

  }

  const filtered =
  allData.filter(row => {

    return Object.values(row).some(value =>

      String(value)
      .toLowerCase()
      .includes(query)

    );

  });


  if(filtered.length === 0){

    results.innerHTML =
    `<div class="no-result">
      No matching patient details were found!
    </div>`;

    return;

  }

  filtered.forEach((item, index) => {

    const card = document.createElement("div");

    card.className = "card";

    let html = `
        <div class="card-header">

            <div class="card-title">
                Patient Record #${index + 1}
            </div>

            <div class="sheet">
                ${item._sheet}
            </div>

        </div>

        <table class="record-table">
            <tbody>
    `;

    for (const key in item) {

        if (key !== "_sheet") {

            html += `
                <tr>
                    <td>${key}</td>
                    <td>${String(item[key] ?? "").replace(/^["']|["']$/g, "").trim()}</td>
                </tr>
            `;

        }

    }

    html += `
            </tbody>
        </table>
    `;

    card.innerHTML = html;

    results.appendChild(card);

  });


}


// ============================
// LIVE SEARCH
// ============================

document
.getElementById("searchInput")
.addEventListener("input", ()=>{

  searchData();

});


// ============================
// ENTER SEARCH
// ============================

document
.getElementById("searchInput")
.addEventListener("keypress", function(e){

  if(e.key === "Enter"){

    searchData();

  }

});


// ============================
// AUTO LOAD
// ============================

loadData();
