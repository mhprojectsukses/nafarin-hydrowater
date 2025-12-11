# Nafarin Hydro Water - Mobile Ordering App

A mobile-first water gallon refill ordering platform for Nafarin Hydro Water depot customers. Members can register, login, and place orders for mineral water gallon refills, while admins manage incoming orders and customer purchases through a dedicated dashboard.

## 🌊 Features

### Member Features
- **Welcome Screen**: Hero section with brand identity and water droplet animations
- **Registration**: Multi-step form with real-time validation (name, phone, address, password)
- **Login**: Simple authentication with phone/email + password
- **Product Catalog**: Browse available water gallon products with images and pricing
- **Order Placement**: Select quantity and place orders with instant confirmation
- **Order History**: View all past orders with status tracking
- **Profile Management**: Edit personal information and view account details

### Admin Features
- **Dashboard Overview**: Real-time statistics of pending, accepted, and total orders
- **Order Management**: Accept, reject, or mark orders as complete
- **Customer Management**: View all registered customers with order statistics
- **Purchase History**: Filter and view all transactions with revenue analytics
- **Real-time Updates**: Automatic refresh of order status changes

## 🎨 Design

The app follows a **Modern Indonesian Service App** aesthetic with:
- Clean, trust-building design
- Ocean blue and aqua color palette
- Smooth animations using Framer Motion
- Responsive mobile-first layout
- ShadCN UI components with custom styling

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the local development URL

## 🔐 Authentication

### Demo Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Member Account:**
- Register a new account through the registration flow
- Or use any previously registered phone number

### How It Works

The app uses localStorage for demo purposes:
- User sessions are stored in `localStorage.getItem('user')`
- All users are stored in `localStorage.getItem('users')`
- Orders are stored in `localStorage.getItem('orders')`

**Note:** In production, replace with actual backend API calls (Supabase, Firebase, etc.)

## 📱 User Flows

### Member Journey
1. **Welcome** → View landing page with features
2. **Register** → Complete 4-step registration (name → phone → address → password)
3. **Login** → Enter credentials
4. **Dashboard** → Access three main tabs:
   - **Products**: Browse and order water gallons
   - **Orders**: View order history with status
   - **Profile**: Manage personal information

### Admin Journey
1. **Login** → Use admin credentials
2. **Admin Dashboard** → Access three main tabs:
   - **Incoming Orders**: Manage pending and active orders
   - **Customers**: View all registered members
   - **Purchase History**: Analyze sales and revenue

## 🛠️ Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **UI Components**: ShadCN UI (Radix UI primitives)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod validation
- **Date Handling**: date-fns
- **Icons**: Lucide React

## 📂 Project Structure

```
src/
├── components/
│   ├── admin/
│   │   ├── IncomingOrdersTab.tsx
│   │   ├── CustomersTab.tsx
│   │   └── PurchaseHistoryTab.tsx
│   ├── member/
│   │   ├── ProductsTab.tsx
│   │   ├── OrdersTab.tsx
│   │   └── ProfileTab.tsx
│   └── ui/                    # ShadCN UI components
├── contexts/
│   └── AuthContext.tsx        # Authentication state management
├── pages/
│   ├── WelcomePage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── MemberDashboard.tsx
│   └── AdminDashboard.tsx
├── App.tsx                    # Main app with routing
└── main.tsx                   # Entry point
```

## 🎯 Key Features Implementation

### Authentication Context
- Centralized auth state management
- Role-based access control (member/admin)
- Protected routes with automatic redirection
- Session persistence with localStorage

### Real-time Updates
- Orders automatically refresh every 2 seconds
- Status changes reflect immediately across admin and member views
- Storage event listeners for cross-tab synchronization

### Responsive Design
- Mobile-first approach
- Adaptive layouts for tablet and desktop
- Touch-friendly UI elements
- Optimized for various screen sizes

### Form Validation
- Multi-step registration with progressive validation
- Real-time error messages
- Phone number format validation (10-13 digits)
- Password strength requirements (min 6 characters)

## 🔄 Order Status Flow

1. **Pending** → Customer places order
2. **Accepted** → Admin accepts the order
3. **Completed** → Admin marks order as delivered
4. **Rejected** → Admin rejects the order (if needed)

## 🎨 Color Palette

- **Primary**: Ocean Blue (`hsl(199, 89%, 48%)`)
- **Secondary**: Fresh Aqua (`hsl(186, 100%, 94%)`)
- **Background**: Clean White with gradient overlays
- **Accents**: Cyan and Blue gradients

## 📝 Future Enhancements

- [ ] Connect to real backend (Supabase/Firebase)
- [ ] Add payment integration
- [ ] Implement push notifications
- [ ] Add delivery tracking with maps
- [ ] Support multiple product variants
- [ ] Add customer reviews and ratings
- [ ] Implement loyalty points system
- [ ] Add admin analytics dashboard
- [ ] Support for multiple delivery addresses
- [ ] WhatsApp integration for order updates

## 🐛 Known Limitations

- Uses localStorage (not suitable for production)
- No actual payment processing
- No real-time notifications
- No image upload for profile pictures
- No password recovery mechanism

## 📄 License

This project is for demonstration purposes.

## 👥 Support

For issues or questions, please contact the development team.

---

Built with ❤️ for Nafarin Hydro Water
