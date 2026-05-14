
---

## 👨‍💻 Task Distribution

| Team Member | Assigned Components | Responsibilities |
|-------------|---------------------|------------------|
| **Waseem Adil** | App.jsx, Project Setup, Integration | Overall architecture, State management, Component integration, Final testing |
| **Saqib Khan** | PriceForm.jsx, PriceChart.jsx | Input form design, Pricing algorithm logic, Chart.js implementation, Data visualization |
| **Zoib Ali** | ResultCard.jsx, SummaryModal.jsx | Result display component, Modal system, Tax calculation, Currency conversion |

### Collaboration Points:
- Daily standups during development
- Code review before final submission
- Shared component library and styling
- Git/GitHub for version control

---

## ⚙️ How It Works

### Step 1: User Input (Saqib's Component)
User enters the following property details:
- City / Area selection
- Property size (Marla)
- Number of bedrooms & bathrooms
- Property age (slider input)

### Step 2: Price Calculation Engine (Saqib + Waseem)
The system calculates:
- Base price per Marla = 5,000,000 PKR
- Room-based adjustments (+5% for >3 bedrooms)
- Age-based depreciation (-10% for age >10 years)
- Land vs construction cost split (60% / 40%)

### Step 3: Result Dashboard (Zoib's Component)
Displays:
- Estimated property value
- Breakdown summary
- Visual pie chart (from Saqib)

### Step 4: Advanced Summary Modal (Zoib's Component)
Triggered after calculation, shows:
- Tax breakdown (2% Transfer + 1% Agency fees)
- Grand total calculation
- Multi-currency conversion

---

## 🎨 UI/UX Highlights

- Modern dashboard design
- Clean professional aesthetic
- Smooth transitions and hover effects
- Responsive grid system
- Card-based layout
- Mobile-first design approach
- Loading states and feedback

---

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager
- Git (for version control)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-team/real-estate-estimator.git
cd real-estate-estimator