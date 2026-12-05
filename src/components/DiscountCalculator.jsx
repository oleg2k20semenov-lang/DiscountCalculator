import { useState } from "react";
import "./DiscountCalculator.css";

const CATEGORIES = [
  { id: "electronics", label: "Электроника", discount: 5 },
  { id: "clothing", label: "Одежда", discount: 15 },
  { id: "groceries", label: "Продукты", discount: 10 },
  { id: "books", label: "Книги", discount: 20 },
  { id: "other", label: "Другое", discount: 0 },
];

const VAT_RATE = 0.22;

function DiscountCalculator() {
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("electronics");
  const [calculated, setCalculated] = useState(false);
  
  const [error, setError] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [includeVat, setIncludeVat] = useState(true);
  const [history, setHistory] = useState([]);

  function handlePriceChange(e) {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setPrice(value);
      setError("");
      setCalculated(false);
    }
  }

  function handleCategoryChange(e) {
    setCategory(e.target.value);
    setCalculated(false);
  }

  function handlePromoChange(e) {
    setPromoCode(e.target.value.toUpperCase());
    setPromoError("");
    setCalculated(false);
  }

  function handleVatChange(e) {
    setIncludeVat(e.target.checked);
    setCalculated(false);
  }

  function handleCalculate() {
    const numPrice = parseFloat(price);

    if (!price.trim()) {
      setError("Введите цену товара");
      setCalculated(false);
      return;
    }
    if (isNaN(numPrice) || numPrice <= 0) {
      setError("Цена должна быть положительным числом");
      setCalculated(false);
      return;
    }

    const trimmedPromo = promoCode.trim().toUpperCase();
    if (trimmedPromo !== "" && trimmedPromo !== "WELCOME10") {
      setPromoError("Неверный промокод");
      setCalculated(false);
      return;
    }

    setError("");
    setPromoError("");
    setCalculated(true);

    const selectedCategory = CATEGORIES.find((c) => c.id === category);
    const discountPercent = selectedCategory ? selectedCategory.discount : 0;
    const baseDiscount = numPrice * (discountPercent / 100);
    const priceAfterBase = numPrice - baseDiscount;
    const isPromoValid = trimmedPromo === "WELCOME10";
    const promoDiscount = isPromoValid ? priceAfterBase * 0.10 : 0;
    const priceAfterAllDiscounts = priceAfterBase - promoDiscount;
    const vatAmount = includeVat ? priceAfterAllDiscounts * VAT_RATE : 0;
    const finalTotal = priceAfterAllDiscounts + vatAmount;

    const newHistoryItem = {
      id: Date.now(),
      price: numPrice,
      category: selectedCategory.label,
      promo: isPromoValid ? "WELCOME10" : "—",
      vat: includeVat ? "Да" : "Нет",
      total: finalTotal
    };

    setHistory((prev) => [newHistoryItem, ...prev].slice(0, 5));
  }

  function handleReset() {
    setPrice("");
    setCategory("electronics");
    setPromoCode("");
    setPromoError("");
    setIncludeVat(true);
    setCalculated(false);
    setError("");
  }

  const selectedCategory = CATEGORIES.find((c) => c.id === category);
  const numPrice = parseFloat(price) || 0;
  const discountPercent = selectedCategory ? selectedCategory.discount : 0;
  const baseDiscountAmount = calculated ? numPrice * (discountPercent / 100) : 0;
  const priceAfterBase = calculated ? numPrice - baseDiscountAmount : 0;
  const isPromoValid = promoCode.trim().toUpperCase() === "WELCOME10";
  const promoDiscountAmount = (calculated && isPromoValid) ? priceAfterBase * 0.10 : 0;
  const priceAfterAllDiscounts = calculated ? priceAfterBase - promoDiscountAmount : 0;
  const vatAmount = (calculated && includeVat) ? priceAfterAllDiscounts * VAT_RATE : 0;
  const total = calculated ? priceAfterAllDiscounts + vatAmount : 0;

  function formatRub(value) {
    return value.toLocaleString("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  return (
    <div className="calculator-wrapper">
      <h2 className="calculator-title">Калькулятор скидок</h2>

      <div className="field">
        <label htmlFor="price" className="field__label">Цена товара (₽)</label>
        <input
          id="price"
          type="text"
          className={`field__input ${error ? "field__input--error" : ""}`}
          value={price}
          onChange={handlePriceChange}
          placeholder="Например: 1000"
          inputMode="decimal"
        />
        {error && <span className="field__error">{error}</span>}
      </div>

      <div className="field">
        <label htmlFor="category" className="field__label">Категория товара</label>
        <select id="category" className="field__input field__select" value={category} onChange={handleCategoryChange}>
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label} — скидка {cat.discount}%
            </option>
          ))}
        </select>
      </div>

      <div className="field" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px', display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="promo" className="field__label" style={{ display: 'block', marginBottom: '0.5rem' }}>Промокод</label>
          <input
            id="promo"
            type="text"
            className={`field__input ${promoError ? "field__input--error" : ""}`}
            value={promoCode}
            onChange={handlePromoChange}
            placeholder="Введите WELCOME10"
          />
          {promoError && <span className="field__error">{promoError}</span>}
        </div>
        
        <div style={{ paddingTop: '1.8rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}>
            <input 
              type="checkbox" 
              checked={includeVat} 
              onChange={handleVatChange} 
              style={{ width: '18px', height: '18px' }}
            />
            Начислить НДС (22%)
          </label>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={handleCalculate}>Рассчитать</button>
        <button type="button" className="btn btn--secondary" onClick={handleReset}>Сбросить</button>
      </div>

      {calculated && (
        <div className="results">
          <div className="results__row">
            <span>Исходная цена:</span>
            <span>{formatRub(numPrice)} ₽</span>
          </div>
          <div className="results__row text-danger">
            <span>Скидка категории ({discountPercent}%):</span>
            <span>-{formatRub(baseDiscountAmount)} ₽</span>
          </div>
          
          {isPromoValid && (
            <div className="results__row text-danger">
              <span>Промокод WELCOME10 (10%):</span>
              <span>-{formatRub(promoDiscountAmount)} ₽</span>
            </div>
          )}

          <div className="results__row">
            <span>Цена со скидками:</span>
            <span>{formatRub(priceAfterAllDiscounts)} ₽</span>
          </div>
          <div className="results__row">
            <span>НДС (22%):</span>
            <span>{includeVat ? `+${formatRub(vatAmount)} ₽` : 'Не начисляется'}</span>
          </div>
          <div className="results__row results__row--total">
            <span>Итого к оплате:</span>
            <span>{formatRub(total)} ₽</span>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="history-block">
          <h3 className="history-title">Последние расчеты (макс. 5)</h3>
          <ul className="history-list">
            {history.map((item) => (
              <li key={item.id} className="history-item">
                <div>
                  <strong>{formatRub(item.price)} ₽</strong> • {item.category}
                  {item.promo !== "—" && ` • Промо: ${item.promo}`}
                  {item.vat === "Да" && " • С НДС"}
                </div>
                <div className="history-total">{formatRub(item.total)} ₽</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default DiscountCalculator;