// Shared Python for Phase 9: ShopSense return-risk data (synthetic orders with a shift parameter for drift).

export const DATA9 = `# ---- ShopSense return-risk data (synthetic): will an order be returned? ----
import numpy as np

CATEGORIES = ["silk saree", "cotton kurta", "kids wear", "footwear", "home decor"]
BASE_RISK = {"silk saree": 0.10, "cotton kurta": 0.18, "kids wear": 0.22, "footwear": 0.30, "home decor": 0.06}


def make_orders(n=2000, seed=0, footwear_share=0.15, size_chart_fixed=False, shift=0.0):
    """Orders with price, discount, delivery days, past returns and a size-mismatch flag; label = returned (0/1).
    shift (0 to 1) moves the world: slower couriers matter more and deep sale discounts are returned less (concept drift)."""
    rng = np.random.default_rng(seed)
    shares = np.array([0.25, 0.25, 0.20, footwear_share, 0.15]); shares = shares / shares.sum()
    cat = rng.choice(len(CATEGORIES), size=n, p=shares)
    price = np.round(np.exp(rng.normal(7.2, 0.6, n)) + np.where(cat == 0, 3000, 0), -1)
    discount = np.clip(rng.normal(0.18, 0.1, n), 0, 0.7)
    delivery_days = rng.integers(1, 9, n)
    past_returns = rng.poisson(0.6, n)
    size_issue = (rng.random(n) < np.where(np.isin(cat, [2, 3]), 0.05 if size_chart_fixed else 0.35, 0.08)).astype(int)
    logit = (np.log(np.array([BASE_RISK[CATEGORIES[c]] for c in cat]) / 0.8) + 1.8 * size_issue + 0.45 * past_returns
             + (2.0 - 4.0 * shift) * discount + (0.12 + 0.5 * shift) * (delivery_days - 4) + 0.15 * np.log(price / 1500))
    returned = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)
    X = np.column_stack([price, discount, delivery_days, past_returns, size_issue, np.eye(len(CATEGORIES))[cat]])
    return X, returned, cat


FEATURES = ["price", "discount", "delivery_days", "past_returns", "size_issue"] + [f"cat_{c.split()[0]}" for c in CATEGORIES]
`;
