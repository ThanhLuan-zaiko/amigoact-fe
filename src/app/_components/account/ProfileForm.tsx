"use client";

import { FiSave } from "react-icons/fi";
import { updateProfile } from "@/app/_actions/account";
import type { User } from "@/lib/account";
import { BIO_MAX, interestsText } from "@/lib/profiles";
import SelectMenu from "../SelectMenu";
import { panel } from "../ui";
import {
  FormMessage,
  SubmitButton,
  TextAreaField,
  TextField,
} from "./FormParts";
import { RequiredLegend } from "./RequiredMarks";
import { useAccountForm } from "./useAccountForm";

const GENDERS = [
  { value: "", label: "Chưa chọn" },
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
  { value: "unspecified", label: "Không muốn nêu" },
];

export default function ProfileForm({ user }: { user: User }) {
  // The saved values stay on screen, so the form is not cleared after saving.
  const { state, pending, formProps } = useAccountForm(updateProfile, {
    resetOnSuccess: false,
  });
  return (
    <form {...formProps} className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
      <FormMessage state={state} />
      <RequiredLegend />
      <TextField
        errors={state.fieldErrors}
        label="Họ và tên"
        name="full_name"
        defaultValue={user.full_name}
        autoComplete="name"
        maxLength={120}
        required
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          errors={state.fieldErrors}
          label="Số điện thoại"
          name="phone"
          type="tel"
          defaultValue={user.phone}
          autoComplete="tel"
        />
        <TextField
          errors={state.fieldErrors}
          label="Ngày sinh"
          name="date_of_birth"
          type="date"
          defaultValue={user.date_of_birth}
        />
      </div>
      <SelectMenu
        label="Giới tính"
        name="gender"
        defaultValue={user.gender ?? ""}
        options={GENDERS}
      />
      <TextField
        errors={state.fieldErrors}
        label="Địa chỉ"
        name="address"
        defaultValue={user.address}
        autoComplete="street-address"
        maxLength={500}
      />
      <div className="flex flex-col gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
        <TextAreaField
          errors={state.fieldErrors}
          label="Giới thiệu bản thân"
          name="bio"
          defaultValue={user.bio}
          maxLength={BIO_MAX}
          hint="Vài dòng về bạn và việc tình nguyện bạn yêu thích. Hiện trên hồ sơ công khai."
        />
        <TextField
          errors={state.fieldErrors}
          label="Sở thích & kỹ năng"
          name="interests"
          defaultValue={interestsText(user.interests)}
          hint="Cách nhau bởi dấu phẩy, ví dụ: sơ cứu, dạy trẻ em, chụp ảnh."
        />
        <SelectMenu
          label="Ai xem được hồ sơ của bạn"
          name="profile_visibility"
          defaultValue={user.profile_visibility}
          options={[
            { value: "public", label: "Thành viên nền tảng" },
            { value: "private", label: "Chỉ mình tôi" },
          ]}
        />
        <SelectMenu
          label="Hiện email trên hồ sơ"
          name="email_visible"
          defaultValue={user.email_visible ? "true" : "false"}
          options={[
            { value: "false", label: "Không hiện" },
            { value: "true", label: "Hiện cho thành viên nền tảng" },
          ]}
        />
      </div>
      {user.account_type === "business" ? (
        <div className="flex flex-col gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <TextField
            errors={state.fieldErrors}
            label="Tên đơn vị"
            name="company_name"
            defaultValue={user.company_name}
            required
          />
          <TextField
            errors={state.fieldErrors}
            label="Mã số thuế"
            name="tax_code"
            defaultValue={user.tax_code}
            required
          />
          <TextField
            errors={state.fieldErrors}
            label="Người đại diện pháp luật"
            name="legal_rep_name"
            defaultValue={user.legal_rep_name}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              errors={state.fieldErrors}
              label="Số giấy tờ người đại diện"
              name="legal_rep_id"
              defaultValue={user.legal_rep_id}
            />
            <TextField
              errors={state.fieldErrors}
              label="Chức vụ người đại diện"
              name="legal_rep_position"
              defaultValue={user.legal_rep_position}
            />
          </div>
        </div>
      ) : null}
      <div>
        <SubmitButton pending={pending} icon={FiSave}>
          Lưu thay đổi
        </SubmitButton>
      </div>
    </form>
  );
}
