import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SYMBOLS = ["2501", "2520", "5534", "5522", "2542", "2548", "9945"]
BENCHMARKS = ["00631L"]
START_TS = int(datetime(2020, 1, 1, tzinfo=timezone.utc).timestamp())
END_TS = int(datetime(2026, 12, 31, tzinfo=timezone.utc).timestamp())

OUT_PATH = Path(__file__).resolve().parent.parent / "data" / "history.json"
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)


def fetch_symbol(code: str):
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{code}.TW"
        f"?period1={START_TS}&period2={END_TS}&interval=1wk&events=div"
    )
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw = json.loads(resp.read().decode("utf-8"))

    result = raw["chart"]["result"][0]
    timestamps = result.get("timestamp", [])
    quote = result["indicators"]["quote"][0]
    opens = quote.get("open", [])
    highs = quote.get("high", [])
    lows = quote.get("low", [])
    closes = quote.get("close", [])
    volumes = quote.get("volume", [])

    divs_raw = result.get("events", {}).get("dividends", {})
    dividends = []
    for ts_str, item in sorted(divs_raw.items(), key=lambda kv: int(kv[0])):
        d_date = datetime.fromtimestamp(int(item["date"]), tz=timezone.utc).strftime("%Y-%m-%d")
        dividends.append({"date": d_date, "amount": round(float(item["amount"]), 4)})

    bars = []
    for i, ts in enumerate(timestamps):
        o, h, l, c, v = opens[i], highs[i], lows[i], closes[i], volumes[i]
        if None in (o, h, l, c):
            continue
        date_str = datetime.fromtimestamp(ts, tz=timezone.utc).strftime("%Y-%m-%d")
        bars.append({
            "d": date_str,
            "o": round(float(o), 2),
            "h": round(float(h), 2),
            "l": round(float(l), 2),
            "c": round(float(c), 2),
            "v": int(v or 0),
        })

    return {"bars": bars, "dividends": dividends}


def main():
    output = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "interval": "1wk",
        "stocks": {},
        "benchmarks": {},
    }
    for code in SYMBOLS:
        print(f"Fetching {code}.TW ...")
        data = fetch_symbol(code)
        print(f"  -> {len(data['bars'])} weekly bars, {len(data['dividends'])} dividends")
        output["stocks"][code] = data

    for code in BENCHMARKS:
        print(f"Fetching benchmark {code}.TW ...")
        data = fetch_symbol(code)
        print(f"  -> {len(data['bars'])} weekly bars, {len(data['dividends'])} dividends")
        output["benchmarks"][code] = data

    OUT_PATH.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Saved to {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
