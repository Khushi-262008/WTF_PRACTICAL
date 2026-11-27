var bank = "Secure Bank Ltd.";
let minSalary = 25000;
const minAge = 18;

// Loan eligibility - if, logical and relational operators
function checkLoanEligibility()
{
    let s = Number(document.getElementById("salary").value);
    let a = Number(document.getElementById("age").value);
    let c = Number(document.getElementById("creditScore").value);

    if (a >= minAge && s >= minSalary) {
        if (c >= 700)
            document.getElementById("eligibilityResult").innerHTML = "Loan Eligible";
        else
            document.getElementById("eligibilityResult").innerHTML = "Low Credit Score";
    } else {
        document.getElementById("eligibilityResult").innerHTML = "Loan Not Eligible";
    }
}

// EMI calculation - arithmetic operators
function calculateEMI()
{
    let p = Number(document.getElementById("loanAmount").value);
    let r = Number(document.getElementById("interestRate").value) / 1200;
    let n = Number(document.getElementById("loanYears").value) * 12;

    let emi = p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);

    document.getElementById("emiResult").innerHTML = "Monthly EMI: ₹" + emi.toFixed(2);
}

// Simple interest - function and return value
function interest(p, r, t) {
    return (p * r * t) / 100;
}

function calculateInterest()
{
    let p = Number(document.getElementById("principal").value);
    let r = Number(document.getElementById("simpleRate").value);
    let t = Number(document.getElementById("time").value);

    document.getElementById("interestResult").innerHTML = "Interest: ₹" + interest(p, r, t).toFixed(2);
}

// For loop - account summary
function generateAccountSummary()
{
    let balance = Number(document.getElementById("accountBalance").value);
    let deposit = Number(document.getElementById("deposit").value);
    let months = Number(document.getElementById("months").value);
    let output = "";

    for (let i = 1; i <= months; i++) {
        balance += deposit;
        output += "Month " + i + ": ₹" + balance + "<br>";
    }

    document.getElementById("accountResult").innerHTML = output;
}

// Switch statement
function showAccountType()
{
    let type = document.getElementById("accountType").value;
    let result;

    switch (type) {
        case "savings": result = "Savings Account"; break;
        case "current": result = "Current Account"; break;
        case "salary": result = "Salary Account"; break;
        case "fixed": result = "Fixed Deposit"; break;
    }

    document.getElementById("accountTypeResult").innerHTML = result;
}

// While loop
let i = 1;
while (i <= 3) {
    console.log("Transaction " + i);
    i++;
}

// Do-while loop
let j = 1;
do {
    console.log("Account Check " + j);
    j++;
} while (j <= 3);
