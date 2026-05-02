/**********************************
 * @Author: System
 * @LastEditor: System
 * @LastEditTime: 2026/05/02
 * @Description: 考勤管理 store
 **********************************/

import dayjs from 'dayjs'
import { defineStore } from 'pinia'

export const useAttendanceStore = defineStore('attendance', {
  state: () => ({
    todayCheckIn: null,
    checkInRecords: [],
    leaveBalance: {
      annual: 10,
      sick: 5,
      personal: 3,
    },
    leaveRequests: [],
  }),
  getters: {
    allLeaveRequests() {
      return this.leaveRequests
    },
    pendingLeaveRequests() {
      return this.leaveRequests.filter(req => req.status === 'pending')
    },
    approvedLeaveRequests() {
      return this.leaveRequests.filter(req => req.status === 'approved')
    },
    rejectedLeaveRequests() {
      return this.leaveRequests.filter(req => req.status === 'rejected')
    },
  },
  actions: {
    setTodayCheckIn(record) {
      this.todayCheckIn = record
    },
    punchIn() {
      const now = dayjs()
      const checkInTime = now.format('HH:mm')
      const checkInStatus = now.isBefore(now.hour(9).minute(0).second(0)) ? 'on_time' : 'late'

      if (!this.todayCheckIn) {
        this.todayCheckIn = {
          date: now.format('YYYY-MM-DD'),
          checkInTime,
          checkInStatus,
          checkOutTime: null,
          checkOutStatus: null,
        }
        this.checkInRecords.push({ ...this.todayCheckIn })
        return { success: true, message: `签到成功！时间：${checkInTime}` }
      }
      else if (!this.todayCheckIn.checkInTime) {
        this.todayCheckIn.checkInTime = checkInTime
        this.todayCheckIn.checkInStatus = checkInStatus
        const index = this.checkInRecords.findIndex(r => r.date === this.todayCheckIn.date)
        if (index !== -1) {
          this.checkInRecords[index] = { ...this.todayCheckIn }
        }
        return { success: true, message: `签到成功！时间：${checkInTime}` }
      }
      return { success: false, message: '今日已签到' }
    },
    punchOut() {
      if (!this.todayCheckIn || !this.todayCheckIn.checkInTime) {
        return { success: false, message: '请先签到' }
      }

      const now = dayjs()
      const checkOutTime = now.format('HH:mm')
      const checkOutStatus = now.isAfter(now.hour(18).minute(0).second(0)) ? 'on_time' : 'early_leave'

      if (!this.todayCheckIn.checkOutTime) {
        this.todayCheckIn.checkOutTime = checkOutTime
        this.todayCheckIn.checkOutStatus = checkOutStatus
        const index = this.checkInRecords.findIndex(r => r.date === this.todayCheckIn.date)
        if (index !== -1) {
          this.checkInRecords[index] = { ...this.todayCheckIn }
        }
        return { success: true, message: `签退成功！时间：${checkOutTime}` }
      }
      return { success: false, message: '今日已签退' }
    },
    getCheckInRecordsByMonth(year, month) {
      return this.checkInRecords.filter((record) => {
        const recordDate = dayjs(record.date)
        return recordDate.year() === year && recordDate.month() + 1 === month
      })
    },
    submitLeaveRequest(request) {
      const { type, startDate, endDate, reason } = request
      const days = dayjs(endDate).diff(dayjs(startDate), 'day') + 1

      if (this.leaveBalance[type] < days) {
        return { success: false, message: '假期不足' }
      }

      this.leaveBalance[type] -= days
      this.leaveRequests.push({
        id: Date.now(),
        type,
        startDate,
        endDate,
        days,
        reason,
        status: 'pending',
        createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      })

      return { success: true, message: '请假申请已提交' }
    },
    approveLeaveRequest(requestId, reason, isApproved) {
      const index = this.leaveRequests.findIndex(req => req.id === requestId)
      if (index === -1) {
        return { success: false, message: '找不到该请假申请' }
      }

      const request = this.leaveRequests[index]
      if (request.status !== 'pending') {
        return { success: false, message: '该申请已被处理' }
      }

      request.status = isApproved ? 'approved' : 'rejected'
      request.approveReason = reason
      request.approveTime = dayjs().format('YYYY-MM-DD HH:mm:ss')

      if (!isApproved) {
        this.leaveBalance[request.type] += request.days
      }

      return { success: true, message: isApproved ? '已批准请假' : '已驳回请假' }
    },
  },
  persist: {
    key: 'attendance-store',
    paths: ['todayCheckIn', 'checkInRecords', 'leaveBalance', 'leaveRequests'],
  },
})
