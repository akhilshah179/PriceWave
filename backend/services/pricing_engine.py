import asyncio
import redis.asyncio as redis
from ..config import settings
from ..models import db_models
from sqlalchemy.ext.asyncio import AsyncSession
import joblib
import pandas as pd
import os

class PricingEngine:
    def __init__(self, redis_url: str):
        self.redis = redis.from_url(redis_url, decode_responses=True, socket_connect_timeout=0.1)
        model_path = os.path.join(os.path.dirname(__file__), 'pricing_model.joblib')
        if os.path.exists(model_path):
            try:
                self.model = joblib.load(model_path)
            except Exception:
                self.model = None
        else:
            self.model = None

    async def get_ai_prediction(self, product_id: int, stock: int, base_price: float):
        clicks = 0
        views = 0
        try:
            keys = [f"product:{product_id}:clicks", f"product:{product_id}:views"]
            vals = await asyncio.wait_for(self.redis.mget(keys), timeout=0.08)
            clicks = int(vals[0] or 0)
            views = int(vals[1] or 0)
        except Exception:
            pass

        multiplier = self._predict_multiplier(clicks, views, stock, base_price)
        return multiplier, clicks, views

    def _predict_multiplier(self, clicks: int, views: int, stock: int, base_price: float) -> float:
        if self.model:
            try:
                features = pd.DataFrame([{
                    'clicks': clicks,
                    'views': views,
                    'stock': stock,
                    'base_price': base_price
                }])
                return float(self.model.predict(features)[0])
            except Exception:
                pass
        
        # Algorithmic fallback
        demand_factor = (clicks * 0.012) + (views * 0.001)
        scarcity_factor = 0.4 if stock == 0 else 0.25 if stock < 5 else 0.1 if stock < 10 else 0.0
        multiplier = max(0.23, min(2.0, 1.0 + demand_factor + scarcity_factor))
        return round(multiplier, 4)

    async def get_batch_predictions(self, products):
        """Batch predicts pricing multipliers and demand metrics in < 5ms for all products."""
        if not products:
            return []

        clicks_map = {}
        views_map = {}

        try:
            keys = []
            for p in products:
                keys.append(f"product:{p.id}:clicks")
                keys.append(f"product:{p.id}:views")

            vals = await asyncio.wait_for(self.redis.mget(keys), timeout=0.1)
            for i, p in enumerate(products):
                c_val = vals[i * 2]
                v_val = vals[i * 2 + 1]
                clicks_map[p.id] = int(c_val or 0)
                views_map[p.id] = int(v_val or 0)
        except Exception:
            for p in products:
                clicks_map[p.id] = 0
                views_map[p.id] = 0

        # Vectorized dataframe prediction
        results = []
        if self.model:
            try:
                df = pd.DataFrame([
                    {
                        'clicks': clicks_map.get(p.id, 0),
                        'views': views_map.get(p.id, 0),
                        'stock': p.stock,
                        'base_price': p.base_price
                    }
                    for p in products
                ])
                multipliers = self.model.predict(df)
                for i, p in enumerate(products):
                    mult = float(multipliers[i])
                    results.append((mult, clicks_map[p.id], views_map[p.id]))
                return results
            except Exception:
                pass

        for p in products:
            c = clicks_map[p.id]
            v = views_map[p.id]
            mult = self._predict_multiplier(c, v, p.stock, p.base_price)
            results.append((mult, c, v))

        return results

    async def update_product_price(self, db: AsyncSession, product: db_models.Product):
        multiplier, _, _ = await self.get_ai_prediction(product.id, product.stock, product.base_price)
        new_price = product.base_price * multiplier

        # Hard safety bounds based on user request (0.23x to 2.0x)
        floor = round(product.base_price * 0.23, 2)
        ceil  = round(product.base_price * 2.00, 2)
        product.current_price = max(floor, min(ceil, round(new_price, 2)))

        return product.current_price

pricing_engine = PricingEngine(settings.REDIS_URL)

