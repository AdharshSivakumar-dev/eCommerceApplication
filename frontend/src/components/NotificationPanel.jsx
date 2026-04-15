import { X, Bell, CheckCheck, Package, Truck, CreditCard, Info } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { timeAgo } from '../utils/formatters';
import Button from './ui/Button';

const TYPE_ICONS = {
  order_created: Package,
  order_confirmed: CreditCard,
  order_processing: Package,
  order_shipped: Truck,
  order_delivered: CheckCheck,
  order_cancelled: X,
  shipping_update: Truck,
  default: Info,
};

export default function NotificationPanel({ isOpen, onClose }) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[1200]" onClick={onClose} />
      <div
        className="fixed top-14 right-4 z-[1300] w-full max-w-sm animate-slide-in-down"
        style={{ maxHeight: 'calc(100vh - 80px)' }}
      >
        <div className="glass-card overflow-hidden flex flex-col" style={{ maxHeight: '500px' }}>
          {/* Header */}
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5" style={{ color: '#2997ff' }} />
              <h3 className="text-base font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: 'rgba(41,151,255,0.2)', color: '#2997ff' }}
                >
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs font-medium hover:underline"
                style={{ color: '#2997ff' }}
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Bell className="w-12 h-12" style={{ color: 'rgba(255,255,255,0.1)' }} />
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  No notifications yet
                </p>
              </div>
            ) : (
              notifications.slice(0, 10).map((notif) => {
                const IconComponent = TYPE_ICONS[notif.type] || TYPE_ICONS.default;
                return (
                  <div
                    key={notif.id}
                    className="flex items-start gap-3 px-5 py-3.5 hover:bg-white/3 transition-colors cursor-pointer"
                    style={{
                      borderLeft: !notif.is_read ? '3px solid #2997ff' : '3px solid transparent',
                    }}
                    onClick={() => !notif.is_read && markRead(notif.id)}
                  >
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                      style={{ background: 'rgba(41,151,255,0.1)' }}
                    >
                      <IconComponent className="w-4 h-4" style={{ color: '#2997ff' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{notif.title}</p>
                      <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {notif.message}
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        {timeAgo(notif.created_at)}
                      </p>
                    </div>
                    {!notif.is_read && (
                      <div
                        className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                        style={{ background: '#2997ff' }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
