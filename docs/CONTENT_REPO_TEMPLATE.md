# GitHub Content Repository Guide

Create a public GitHub repository (e.g. `portfolio-content`) under your GitHub account and set its name in `.env`:

```env
VITE_GITHUB_USERNAME=your-github-username
VITE_GITHUB_CONTENT_REPO=portfolio-content
VITE_GITHUB_CONTENT_BRANCH=main
```

Add the following Markdown files to the root of that repository. Whenever you edit them on GitHub, your portfolio updates automatically without redeploying code.

---

## 1. `about.md`

```markdown
Hi, I'm **Madhu**, a Data Analyst passionate about turning messy datasets into clear business decisions.

- Focused on SQL, Python, Power BI, and statistical storytelling
- Experienced in building automated reporting pipelines and executive dashboards
```

---

## 2. `skills.md`

```markdown
# Skills

## Data Analysis & Languages
- SQL, Python, Pandas, NumPy, Excel

## BI & Visualization
- Power BI, Tableau, Matplotlib, Seaborn

## Databases & Cloud
- PostgreSQL, BigQuery, Snowflake
```

---

## 3. `experience.md`

```markdown
# Experience

## Data Analyst | Company Name | Jan 2024 – Present
- Built automated KPI dashboards in Power BI reducing manual reporting time by 40%.
- Wrote complex SQL queries across 5M+ row tables to uncover customer churn drivers.

## Junior Data Analyst | Previous Company | Jun 2022 – Dec 2023
- Cleaned and validated weekly sales datasets using Python and Pandas.
```

---

## 4. `certifications.md`

```markdown
# Certifications

- Google Data Analytics Professional Certificate | Coursera | 2024 | https://coursera.org/verify/example
- Microsoft Certified: Power BI Data Analyst Associate | Microsoft | 2024 | https://learn.microsoft.com/example
```

---

## 5. Projects (`ProjectsSection`)

Public repositories under `VITE_GITHUB_USERNAME` are fetched automatically along with their `README.md`.
To show only specific repositories, add a GitHub topic (e.g. `portfolio`) to those repos and set:

```env
VITE_GITHUB_PROJECT_TOPIC=portfolio
```

