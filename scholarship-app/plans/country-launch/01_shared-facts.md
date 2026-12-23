# Step 1: shared facts for the country

Get the facts that every page repeats right once, before any page is written.

## Inputs
- Working (this run): `countries/<country>/STATUS.md`
- Reference (every run): `../../docs/study-abroad/TERMS.md`

## Process
1. Read the government immigration site. Record the visa fee, living-money rule, travel money, income route, work limit, English tests, health cover, stay after study, and any rule with a start date in the next 12 months.
2. Record the central bank exchange rate and its date.
3. For each fact save the value, exact quote, URL and date read. If a page shows different content by country or student type, write which view you read.
4. Look for existing `sa_facts` rows before adding new ones. Two rows for one fact will drift apart.

## Outputs
- `plans/<country>-research/<country>-visa-facts.md`

## Check
A second read of each official page finds the same value. Any fact without a quote is marked "not found", never estimated.
