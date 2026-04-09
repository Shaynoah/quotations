# Group Life Quotation (Standalone)

This is a fresh Group Life quotation project created in `qoutation-life`, separate from your older `quotation` folder.

## Formula Coverage

- Total Number of Members = input count
- Total Sum Assured (Credit) = total loans
- Average Sum Assured = total loans / members
- LE Sum Assured = members * last expense per member
- FCL = min((average sum assured * bracket multiplier), bracket cap)
- Basic Group Credit Premium = (total loans / 1000) * credit rate
- Basic Funeral Premium = (LE sum assured / 1000) * funeral rate
- Total Basic Premium = group credit + funeral
- Taxes/Levies = total basic premium * 0.0045
- Total Premium = total basic premium + taxes
- Display Premium = KES + rounded total premium
- Average duration months = days / 30.4375
- Pro-rata premium = (sum assured / 1000) * rate * (duration months / 12)

## Run

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
npm install
npm run dev
```
