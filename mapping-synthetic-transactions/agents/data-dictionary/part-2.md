> Synthetic data from Medianville, a project by Jason James. Read https://medianville.jasonjames.works/llms.txt first.

# Data dictionary, part 2

Part 2 of 2, split to keep each page under about 8,000 tokens: https://medianville.jasonjames.works/agents/data-dictionary.md, https://medianville.jasonjames.works/agents/data-dictionary/part-2.md

## Sources

- **prompt**: the generator prompt the first run was made from, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/story/01-one-day/medianville-transaction-generator-prompt.md ("Output files")
- **v1 README**: the README.md inside the v1 zip, https://raw.githubusercontent.com/jas0nmjames/playground/main/mapping-synthetic-transactions/data/medianville_2027-03-03.zip ("Reading records.csv")
- **day README**: the README.md inside each v2 zip ("Files"); see https://medianville.jasonjames.works/agents/runs/v2-2027-03-03.md
- **summary**: the run's summary.md; the baseline day's is in https://medianville.jasonjames.works/agents/runs/v2-2027-03-03.md
- **README**: the project README, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/README.md
- **explorer**: the label the data explorer gives the column, https://medianville.jasonjames.works/explorer/
- **output.py**: the code that writes the tables, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/output.py
- **engine.py**: the code that writes each record, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/engine.py
- **blocks.py**: the code that tags records with the systems lens's blocks, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/blocks.py
- **population.py**: the code that makes the households and people, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/population.py
- **people_v3.py, trips.py, cardtiming.py**: the code for home values and savings, trips to work and card timing, in https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/
- **finance.py**: the code that opens each household's wallets and accounts, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/finance.py
- **orgs.py**: the code that makes the organizations, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/orgs.py
- **config.py**: https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/config.py
- **context.py**: the code that writes public_services_context.csv, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/context.py
- **text.py**: https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/text.py
- **sample_records.py**: the tool that prints records as cards for reading, https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/tools/sample_records.py
- **trust.py, jobs.py, worked.py, help_jobs.py, help_gaps.py**: the code for the trust records, job titles, what worked and help, in https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/sim/medianville_sim/
- **month record**: https://medianville.jasonjames.works/agents/month.md
