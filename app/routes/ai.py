from fastapi import APIRouter
from pydantic import BaseModel
from app.routes import upload

router = APIRouter()

# Request Model
class QueryRequest(BaseModel):
    question: str

#GENERATE INSIGHTS
def generate_insights(action, data):
    # Handle no data
    if not data or "error" in data:
        return "No data available to generate insights"

    # TOP PRODUCT
    if action == "top_product":
        top_item = max(data, key=data.get)
        return f"{top_item} is the top selling product with sales of {data[top_item]}"

    # AVERAGE PRICE
    elif action == "avg_price":
        top_item = max(data, key=data.get)
        return f"{top_item} has the highest average price of {data[top_item]:.2f}"

    # TOTAL SALES
    elif action == "total_sales":
        return f"Total sales across all products is {data['total_sales']}"
    else:
        return "I couldn't understand the query"

#EXECUTION FUNCTION
def execute_action(action):
    df = upload.df_global   # Correct usage
    if df is None:
        return {"error": "No data uploaded"}

    if action == "top_product":
        result = (
            df.groupby("product")["total_sales"]
            .sum()
            .sort_values(ascending=False)
            .head(5)
            .to_dict()
        )
    elif action == "avg_price":
        result = (
            df.groupby("product")["price"]
            .mean()
            .to_dict()
        )
    elif action == "total_sales":
        result = {
            "total_sales": float(df["total_sales"].sum())
        }
    else:
        return {"error": "Unknown action"}
    return result

#MAIN API
@router.post("/ask")
def ask_question(request: QueryRequest):
    # Normalize input (IMPORTANT FIX)
    question = request.question.lower().strip()

    #Handle plural words
    question = question.replace("products", "product")

    #FIXED CONDITIONS
    if "top" in question and "product" in question:
        action = "top_product"

    elif "average" in question and "price" in question:
        action = "avg_price"

    elif "sales" in question:
        action = "total_sales"

    else:
        action = "unknown"

    # EXECUTE
    result = execute_action(action)
    insight = generate_insights(action, result)

    return {
        "action": action,
        "result": result,
        "insight": insight
    }