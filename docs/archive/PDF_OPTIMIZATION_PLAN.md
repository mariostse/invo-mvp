# PDF Generation Speed Optimization Plan

## 🔍 Current Bottlenecks Found

### Time Killers in Current Setup:
1. **Font loading wait**: 2000ms (2 seconds)
2. **CSS application wait**: 1000ms (1 second)  
3. **Network idle wait**: Can take 5-10+ seconds
4. **Browser launch**: 3-5 seconds on cold start
5. **PDF rendering timeout**: 30 seconds max

**Total current time**: ~15-30 seconds (too slow for free tier!)

---

## ⚡ Optimizations to Apply

### 1. **Reduce Wait Times** (Save 2-3 seconds)
- Change font wait from 2000ms → 500ms
- Change CSS wait from 1000ms → 300ms
- Change `waitUntil: 'networkidle'` → `'domcontentloaded'`

### 2. **Optimize Browser Launch** (Save 1-2 seconds)
- Add `--single-process` flag
- Add `--disable-features=AudioServiceOutOfProcess`
- Remove unnecessary security checks for PDF generation

### 3. **Simplify HTML** (Save 1-2 seconds)
- Inline all CSS (no external requests)
- Embed fonts if needed
- Remove unnecessary elements
- Reduce image sizes

### 4. **Add Browser Pooling** (Save 3-5 seconds on subsequent requests)
- Keep browser instance alive
- Reuse context
- Only create new page for each PDF

### 5. **Reduce PDF Quality** (Save 1-2 seconds)
- Lower DPI from 2.0 → 1.5
- Compress images
- Simplify gradients

---

## 🎯 Target Times

| Scenario | Current | Target | Savings |
|----------|---------|--------|---------|
| **Cold Start** (first request) | 25-30s | 12-15s | 50% faster |
| **Warm** (browser running) | 15-20s | 5-8s | 65% faster |

**Goal**: Get under 20 seconds for Koyeb free tier timeout

---

## 🚀 Implementation Steps

### Phase 1: Quick Wins (30 min)
- ✅ Reduce wait times
- ✅ Change waitUntil strategy  
- ✅ Add faster browser flags
- ✅ Inline all CSS

### Phase 2: Advanced (1-2 hours)
- ✅ Browser instance pooling
- ✅ HTML optimization
- ✅ Image compression

### Phase 3: Fine-tuning (optional)
- Monitor performance
- A/B test settings
- Add caching

---

## 📊 Expected Results

**After Phase 1 optimizations:**
- Cold start: ~15 seconds (from 25s)
- Warm: ~8 seconds (from 18s)
- **Success rate on Koyeb free tier: ~70-80%**

**After Phase 2:**
- Cold start: ~12 seconds
- Warm: ~5 seconds  
- **Success rate: ~90-95%**

---

Ready to implement?

