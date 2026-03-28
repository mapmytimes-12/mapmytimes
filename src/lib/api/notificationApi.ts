import { axiosClient } from './axiosClient'

export const getNotifications = (page=0, size=20) =>
  axiosClient.get('/notifications',
    {params:{page,size}}).then(r=>r.data)

export const getUnreadCount = () =>
  axiosClient.get('/notifications/unread-count')
    .then(r=>r.data)

export const markNotificationRead = (id: string) =>
  axiosClient.put(`/notifications/${id}/read`)
    .then(r=>r.data)

export const markAllNotificationsRead = () =>
  axiosClient.put('/notifications/read-all')
    .then(r=>r.data)

export const deleteNotification = (id: string) =>
  axiosClient.delete(`/notifications/${id}`)
    .then(r=>r.data)

export const subscribeNewsletter = (email: string) =>
  axiosClient.post('/newsletter/subscribe', {email})
    .then(r=>r.data)

export const unsubscribeNewsletter = (
  email: string, token?: string) =>
  axiosClient.post('/newsletter/unsubscribe',
    {email,token}).then(r=>r.data)

export const submitContactForm = (data: {
  name: string
  email: string
  subject: string
  message: string
}) => axiosClient.post('/contact', data).then(r=>r.data)
