from fastapi import APIRouter, UploadFile, File
import pandas as pd

router = APIRouter()
#GLOBAL STORAGE
df_global = None
#UPLOAD ENDPOINT
@router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    global df_global
    df_global = pd.read_csv(file.file)
    
    return {
        "message": "File uploaded successfully",
        "columns": list(df_global.columns),
        "rows": len(df_global)
    }

#CHART FORMATTER
def format_for_chart(data):
    return [{"name": k, "value": float(v)} for k, v in data.items()]

#ANALYSIS ENDPOINTS
@router.get("/analysis")
def analyze_data():
    global df_global
    if df_global is None:
        return {"error": "No file uploaded"}
    #EXAMPLE 1: total sales per product
    sales_by_product = (
        df_global.groupby("product")["total_sales"]
        .sum()
        .sort_values(ascending=False)
        .to_dict()
    )

    #Top 5 sakes by date
    top_sales = (
         df_global.groupby("date")["total_sales"]
        .sum().sort_values(ascending=False)
        .head(5)
        .to_dict()
    )
    #EXAMPLE 2: Average price per product
    avg_price = (
        df_global.groupby("product")["price"]
        .mean()
        .to_dict()
    )
    return {
        "sales_by_product": 
    format_for_chart(sales_by_product),
        "top_sales": format_for_chart(top_sales),
        "avg_price": format_for_chart(avg_price)
    }