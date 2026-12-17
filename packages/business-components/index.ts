import { App } from "vue"
import * as Icons from "@element-plus/icons-vue"
import "element-plus/dist/index.css"
import ChooseIcon from "./ChooseIcon"
import ChooseArea from "./ChooseArea"
import Calendar from "./Calendar"
import CityPicker from "./CityPicker"
import Form from "./Form"
import Menu from "./Menus"
import ModalForm from "./ModalForm"
import NoticeList from "./NoticeList"
import Notification from "./Notification"
import Progress from "./Progress"
import Table from "./Table"
import TimePicker from "./TimePicker"
import Trend from "./Trend"
import RemoteSelect from "./RemoteSelect"
import DiffViewer from "./DiffViewer"
import UploadQueue from "./UploadQueue"
import { toLine } from "@element-plus-plus/utils"

export * from "@element-plus-plus/utils"
export * from "./ChooseIcon"
export * from "./ChooseArea"
export * from "./Calendar"
export * from "./CityPicker"
export * from "./Form"
export * from "./Menus"
export * from "./ModalForm"
export * from "./NoticeList"
export * from "./Notification"
export * from "./Progress"
export * from "./Table"
export * from "./TimePicker"
export * from "./Trend"
export * from "./RemoteSelect"
export * from "./DiffViewer"
export * from "./UploadQueue"

const components = [
  ChooseIcon,
  ChooseArea,
  Calendar,
  CityPicker,
  Form,
  Menu,
  ModalForm,
  NoticeList,
  Notification,
  Progress,
  Table,
  TimePicker,
  Trend,
  RemoteSelect,
  DiffViewer,
  UploadQueue
]

export default {
  install(app: App) {
    for (const i in Icons) {
      app.component(`el-icon-${toLine(i)}`, (Icons as any)[i])
      // 兼容旧版未使用连字符的图标名称，例如 el-icon-arrowup。
      if (toLine(i) !== i.toLowerCase()) {
        app.component(`el-icon-${i.toLowerCase()}`, (Icons as any)[i])
      }
    }
    components.map((item) => {
      return app.use(item)
    })
  }
}
