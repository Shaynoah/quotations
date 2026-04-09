from datetime import datetime
import os

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

COUNTER_FILE = os.path.join(os.path.dirname(__file__), "quotation_counter.txt")
FCL_RULES = [
    {"min": 10, "max": 25, "multiple": 1.5, "max_cover": 5000000},
    {"min": 26, "max": 50, "multiple": 2, "max_cover": 7500000},
    {"min": 51, "max": 200, "multiple": 3, "max_cover": 10000000},
    {"min": 201, "max": 600, "multiple": 4, "max_cover": 15000000},
    {"min": 601, "max": float("inf"), "multiple": 5, "max_cover": 20000000},
]


def num(v):
    try:
        return float(str(v).replace(",", "").strip())
    except Exception:
        return 0.0


def fmt(value, decimals=2):
    if value is None:
        return ""
    return f"{value:,.{decimals}f}"


def fcl_value(members, total_loans):
    if members <= 0 or total_loans <= 0:
        return None
    avg = total_loans / members
    for r in FCL_RULES:
        if r["min"] <= members <= r["max"]:
            calc = avg * r["multiple"]
            return min(calc, r["max_cover"])
    return None


@app.route("/api/calculate", methods=["POST"])
def calculate():
    d = request.json or {}
    total_loans = num(d.get("totalLoans"))
    members = int(num(d.get("noOfMembers")))
    last_expense = num(d.get("lastExpense"))
    credit_rate = num(d.get("ratePerMille"))
    funeral_rate = num(d.get("groupFuneralCover"))
    avg_duration_days = num(d.get("averageDurationDays"))
    prorata_sum_assured = num(d.get("prorataSumAssured"))
    prorata_rate = num(d.get("prorataRate"))
    prorata_days = num(d.get("prorataDurationDays"))

    avg_sum_assured = (total_loans / members) if members > 0 else None
    le_sum_assured = (members * last_expense) if members > 0 and last_expense > 0 else None
    fcl = fcl_value(members, total_loans)

    basic_group_credit = (total_loans / 1000.0) * credit_rate if total_loans > 0 and credit_rate > 0 else None
    basic_funeral = (le_sum_assured / 1000.0) * funeral_rate if le_sum_assured and funeral_rate > 0 else None

    b1 = basic_group_credit or 0
    b2 = basic_funeral or 0
    total_basic = b1 + b2 if (b1 or b2) else None
    taxes = (total_basic * 0.0045) if total_basic else None
    total_premium = (total_basic + taxes) if total_basic else None
    display = f"KES {round(total_premium):,}" if total_premium else ""

    avg_duration_months = (avg_duration_days / 30.4375) if avg_duration_days > 0 else None
    prorata_duration_months = (prorata_days / 30.4375) if prorata_days > 0 else None
    prorata_premium = None
    if prorata_sum_assured > 0 and prorata_rate > 0 and prorata_duration_months:
        prorata_premium = (prorata_sum_assured / 1000.0) * prorata_rate * (prorata_duration_months / 12.0)

    return jsonify(
        {
            "deathSumAssured": fmt(total_loans, 0) if total_loans > 0 else "",
            "ptdSumAssured": fmt(total_loans, 0) if total_loans > 0 else "",
            "averageSumAssured": fmt(avg_sum_assured, 2) if avg_sum_assured else "",
            "leSumAssured": fmt(le_sum_assured, 0) if le_sum_assured else "",
            "fcl": fmt(fcl, 2) if fcl else "",
            "basePremium": fmt(basic_group_credit, 2) if basic_group_credit else "",
            "funeralCoverPremium": fmt(basic_funeral, 2) if basic_funeral else "",
            "premiumBeforeTax": fmt(total_basic, 2) if total_basic else "",
            "taxes": fmt(taxes, 2) if taxes else "",
            "totalPremium": fmt(total_premium, 2) if total_premium else "",
            "displayPremium": display,
            "averageDurationMonths": fmt(avg_duration_months, 4) if avg_duration_months else "",
            "prorataDurationMonths": fmt(prorata_duration_months, 4) if prorata_duration_months else "",
            "prorataPremium": fmt(prorata_premium, 2) if prorata_premium else "",
            "coefficients": {
                "creditRate": 4.0,
                "funeralRate": 5.0,
                "taxRate": 0.0045,
                "daysInMonthConstant": 30.4375,
            },
        }
    )


def next_quotation_number():
    year = datetime.now().year
    counter = 0
    if os.path.exists(COUNTER_FILE):
        try:
            content = open(COUNTER_FILE, "r", encoding="utf-8").read().strip()
            y, c = content.split(",")
            if int(y) == year:
                counter = int(c)
        except Exception:
            counter = 0
    counter += 1
    with open(COUNTER_FILE, "w", encoding="utf-8") as f:
        f.write(f"{year},{counter}")
    return f"GL/{counter:03d}/{year}"


@app.route("/api/generate-quotation-number", methods=["GET"])
def generate_quotation_number():
    return jsonify({"quotationNumber": next_quotation_number()})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(port=5001, debug=True)
