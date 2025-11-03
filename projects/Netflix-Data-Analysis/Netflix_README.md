# Netflix Data Analysis

A professional exploratory data analysis (EDA) on Netflix movies and TV shows dataset.

## Project Overview
This project analyzes Netflix content to extract meaningful insights about:
- Content distribution (Movies vs TV Shows)
- Top genres
- Top countries producing content
- Yearly content addition trends

Interactive visualizations are included for better exploration.

## Technologies Used
- **Python 3.10+**
- **pandas, numpy**: Data manipulation and cleaning
- **matplotlib, seaborn**: Data visualization
- **plotly.express**: Interactive charts

## Folder Structure
```
Netflix_Analysis/
├── data/
│   └── netflix_titles.csv
├── visuals/
│   ├── type_count.png
│   ├── top_genres.png
│   ├── top_countries.png
│   ├── yearly_trend.png
│   └── top_countries_interactive.html
├── Netflix_Analysis_Professional.ipynb
├── README.md
└── requirements.txt
```

## Features
- **Automatic plot saving:** All matplotlib plots are automatically saved in `visuals/`
- **Interactive plots:** Top countries visualized interactively using Plotly
- **Insights Extraction:** Top genre each year, top countries in last 5 years
- **Portfolio-ready:** Clean Markdown in notebook with clear explanations

## How to Run
1. Clone the repository:
```bash
git clone <your-github-repo-link>
```
2. Install dependencies:
```bash
pip install -r requirements.txt
```
3. Run the notebook:
```bash
jupyter notebook Netflix_Analysis_Professional.ipynb
```
4. *(Optional)* Run Streamlit dashboard:
```bash
streamlit run app.py
```

## Author
**Arshia Azhdari**  
Portfolio-ready Data Analyst / ML Enthusiast
