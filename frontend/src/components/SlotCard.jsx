// 📁 frontend/src/components/SlotCard.jsx
// PURPOSE: Reusable card component to display slot information

/**
 * 🎴 SLOT CARD COMPONENT
 * Displays a single slot with booking button
 * 
 * @param {Object} props
 * @param {Object} props.slot - Slot data object
 * @param {Function} props.onBook - Callback function when book button clicked
 * @param {Boolean} props.isBooked - Whether current user has booked this slot
 * @param {Boolean} props.loading - Loading state during booking
 */
const SlotCard = ({ slot, onBook, isBooked = false, loading = false }) => {
  // ====================================
  // HELPER FUNCTIONS
  // ====================================
  
  /**
   * 📅 FORMAT DATE
   * Converts ISO date string to readable format
   * @param {String} dateString - ISO date string
   * @returns {String} - Formatted date
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    
    // Options for formatting
    const options = {
      weekday: 'short',  // Mon, Tue, etc.
      year: 'numeric',
      month: 'short',    // Jan, Feb, etc.
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    
    return date.toLocaleDateString('en-US', options);
  };

  /**
   * ⏱️ GET DURATION
   * Calculates duration between start and end time
   * @returns {String} - Duration in hours/minutes
   */
  const getDuration = () => {
    const start = new Date(slot.startTime);
    const end = new Date(slot.endTime);
    const diffMs = end - start;  // Difference in milliseconds
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  /**
   * 🎨 GET STATUS COLOR
   * Returns color classes based on slot status
   * @returns {String} - Tailwind color classes
   */
  const getStatusColor = () => {
    if (slot.isBlocked) {
      return 'bg-red-100 text-red-800';
    }
    if (isBooked) {
      return 'bg-green-100 text-green-800';
    }
    return 'bg-blue-100 text-blue-800';
  };

  /**
   * 📝 GET STATUS TEXT
   * Returns status text based on slot state
   * @returns {String} - Status message
   */
  const getStatusText = () => {
    if (slot.isBlocked) {
      return 'Blocked';
    }
    if (isBooked) {
      return 'Booked';
    }
    return 'Available';
  };

  // ====================================
  // RENDER
  // ====================================
  
  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border-l-4 border-indigo-500 hover:scale-105 transform">
      {/* Header with Title and Status Badge */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            📍 {slot.title}
          </h3>
        </div>
        
        {/* Status Badge */}
        <div>
          {slot.isBlocked ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500 text-white">
              🚫 Blocked
            </span>
          ) : isBooked ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white">
              ✅ Booked
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500 text-white">
              ✨ Available
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {slot.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {slot.description}
        </p>
      )}

      {/* Time Information */}
      <div className="space-y-3 mb-6 bg-gray-50 p-4 rounded-lg">
        {/* Start Time */}
        <div className="flex items-center text-sm">
          <span className="text-2xl mr-3">🕐</span>
          <div>
            <span className="text-gray-500 text-xs">Starts</span>
            <p className="font-semibold text-gray-900">{formatDate(slot.startTime)}</p>
          </div>
        </div>

        {/* End Time */}
        <div className="flex items-center text-sm">
          <span className="text-2xl mr-3">🕑</span>
          <div>
            <span className="text-gray-500 text-xs">Ends</span>
            <p className="font-semibold text-gray-900">{formatDate(slot.endTime)}</p>
          </div>
        </div>

        {/* Duration */}
        <div className="flex items-center text-sm">
          <span className="text-2xl mr-3">⏱️</span>
          <div>
            <span className="text-gray-500 text-xs">Duration</span>
            <p className="font-semibold text-gray-900">{getDuration()}</p>
          </div>
        </div>
      </div>

      {/* Creator Info */}
      {slot.createdBy && (
        <div className="text-xs text-gray-500 mb-4 flex items-center">
          <span className="mr-2">👤</span>
          Created by: <span className="font-semibold ml-1">{slot.createdBy.name}</span>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={() => onBook(slot._id)}
        disabled={slot.isBlocked || isBooked || loading}
        className={`w-full py-2 px-4 rounded-md font-medium text-sm transition-colors ${
          slot.isBlocked || isBooked
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : loading
            ? 'bg-indigo-400 text-white cursor-wait'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Booking...
          </span>
        ) : slot.isBlocked ? (
          'Blocked'
        ) : isBooked ? (
          'Already Booked'
        ) : (
          'Book This Slot'
        )}
      </button>
    </div>
  );
};

export default SlotCard;

/* 
📚 KEY CONCEPTS:

1. REUSABLE COMPONENT:
   - Can be used in multiple places
   - Accepts props for customization
   - Single responsibility (display slot)

2. DATE FORMATTING:
   - toLocaleDateString() - browser API
   - Options object for custom format
   - User-friendly date display

3. DYNAMIC STYLING:
   - getStatusColor() - different colors for status
   - Conditional classes based on state
   - Disabled state changes appearance

4. SVG ICONS:
   - Inline SVG for icons
   - Scalable and customizable
   - No external icon library needed

💡 COMPONENT PROPS:

slot: {
  _id: '123',
  title: 'Meeting Room A',
  description: 'Main conference room',
  startTime: '2026-01-25T14:00:00',
  endTime: '2026-01-25T15:00:00',
  isBlocked: false,
  createdBy: { name: 'John' }
}

onBook: function(slotId) { ... }
isBooked: true/false
loading: true/false

🎯 BUTTON STATES:

Available:
- Blue background
- Clickable
- "Book This Slot"

Blocked:
- Gray background
- Disabled cursor
- "Blocked"

Already Booked:
- Gray background
- Disabled cursor
- "Already Booked"

Loading:
- Light blue background
- Spinning icon
- "Booking..."

📅 DATE FORMATTING EXAMPLE:

Input: "2026-01-25T14:00:00"
Output: "Sat, Jan 25, 2026, 02:00 PM"

⏱️ DURATION CALCULATION:

Start: 2:00 PM
End: 3:30 PM
  ↓
Difference: 90 minutes
  ↓
Hours: 90 ÷ 60 = 1 hour
Minutes: 90 % 60 = 30 minutes
  ↓
Display: "1h 30m"

🎨 STATUS COLORS:

Available → bg-blue-100 text-blue-800
Booked → bg-green-100 text-green-800
Blocked → bg-red-100 text-red-800

💡 USAGE EXAMPLE:

<SlotCard
  slot={slot}
  onBook={handleBooking}
  isBooked={userBookedSlots.includes(slot._id)}
  loading={bookingLoading === slot._id}
/>

🔄 COMPONENT FLOW:

Receives slot data as prop
  ↓
Formats dates and calculates duration
  ↓
Determines status (available/booked/blocked)
  ↓
Renders card with appropriate styling
  ↓
User clicks book button
  ↓
Calls onBook(slot._id)
  ↓
Parent component handles booking
*/