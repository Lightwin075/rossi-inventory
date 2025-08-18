'use client';

import { Fragment, useState, useEffect } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { 
  BellIcon, 
  XMarkIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  type: 'LOW_STOCK' | 'EXPIRING' | 'PAYMENT_DUE' | 'CUSTOM';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationPanel({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      if (open) {
        try {
          setLoading(true);
          const response = await api.get('/api/notifications?limit=5');
          setNotifications(response.data.notifications || []);
        } catch (error) {
          console.error('Error fetching notifications:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchNotifications();
  }, [open]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}`, { isRead: true });
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    router.push('/notifications');
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'LOW_STOCK':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      case 'EXPIRING':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'PAYMENT_DUE':
        return <InformationCircleIcon className="h-5 w-5 text-red-500" />;
      case 'CUSTOM':
        return <BellIcon className="h-5 w-5 text-blue-500" />;
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={setOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                    <div className="flex-1 overflow-y-auto py-6 px-4 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900">
                          Notificaciones
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="-m-2 p-2 text-gray-400 hover:text-gray-500"
                            onClick={() => setOpen(false)}
                          >
                            <span className="sr-only">Cerrar panel</span>
                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-8">
                        <div className="flow-root">
                          {loading ? (
                            <div className="space-y-4">
                              {[...Array(3)].map((_, i) => (
                                <div key={i} className="flex animate-pulse">
                                  <div className="flex-shrink-0 pt-1">
                                    <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                                  </div>
                                  <div className="ml-3 flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : notifications.length === 0 ? (
                            <div className="text-center py-12">
                              <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
                              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay notificaciones</h3>
                              <p className="mt-1 text-sm text-gray-500">
                                No tienes notificaciones pendientes.
                              </p>
                            </div>
                          ) : (
                            <ul className="-my-4 divide-y divide-gray-200">
                              {notifications.map((notification) => (
                                <li key={notification.id} className="py-4">
                                  <div className="flex items-start">
                                    <div className="flex-shrink-0 pt-1">
                                      {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="ml-3 flex-1">
                                      <p className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900' : 'text-gray-500'}`}>
                                        {notification.title}
                                      </p>
                                      <p className={`mt-1 text-sm ${!notification.isRead ? 'text-gray-700' : 'text-gray-400'}`}>
                                        {notification.message}
                                      </p>
                                      <p className="mt-1 text-xs text-gray-500">
                                        {new Date(notification.createdAt).toLocaleDateString('es-ES', {
                                          year: 'numeric',
                                          month: 'short',
                                          day: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </p>
                                    </div>
                                    {!notification.isRead && (
                                      <div className="ml-4 flex-shrink-0 self-center">
                                        <button
                                          onClick={() => handleMarkAsRead(notification.id)}
                                          className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                        >
                                          Marcar como leída
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 py-6 px-4 sm:px-6">
                      <div className="flex justify-center text-sm text-gray-500">
                        <button
                          onClick={handleViewAll}
                          className="text-indigo-600 font-medium hover:text-indigo-500"
                        >
                          Ver todas las notificaciones
                        </button>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}