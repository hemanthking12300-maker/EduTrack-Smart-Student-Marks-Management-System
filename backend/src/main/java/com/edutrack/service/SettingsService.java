package com.edutrack.service;

import com.edutrack.dto.SettingsDto;
import com.edutrack.model.AppSetting;
import com.edutrack.repository.AppSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    public static final String KEY_COLLEGE_NAME = "college_name";
    public static final String DEFAULT_COLLEGE_NAME = "VSB ENGINEERING COLLEGE";

    private final AppSettingRepository appSettingRepository;

    public SettingsService(AppSettingRepository appSettingRepository) {
        this.appSettingRepository = appSettingRepository;
    }

    public SettingsDto getSettings() {
        String collegeName = appSettingRepository.findById(KEY_COLLEGE_NAME)
                .map(AppSetting::getSettingValue)
                .orElse(DEFAULT_COLLEGE_NAME);
        return new SettingsDto(collegeName);
    }

    @Transactional
    public SettingsDto updateSettings(SettingsDto dto) {
        String cleanCollegeName = dto.getCollegeName().trim();
        AppSetting setting = appSettingRepository.findById(KEY_COLLEGE_NAME)
                .orElse(new AppSetting(KEY_COLLEGE_NAME, cleanCollegeName));
        setting.setSettingValue(cleanCollegeName);
        appSettingRepository.save(setting);
        return new SettingsDto(cleanCollegeName);
    }
}
