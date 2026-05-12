package com.zhxy.alumni.service.impl;

import cn.hutool.core.util.StrUtil;
import cn.hutool.poi.excel.ExcelReader;
import cn.hutool.poi.excel.ExcelUtil;
import cn.hutool.poi.excel.ExcelWriter;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniTeacherArchive;
import com.zhxy.alumni.mapper.AlumniTeacherArchiveMapper;
import com.zhxy.alumni.service.AlumniTeacherArchiveService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class AlumniTeacherArchiveServiceImpl extends ServiceImpl<AlumniTeacherArchiveMapper, AlumniTeacherArchive> implements AlumniTeacherArchiveService {

    @Override
    public void importExcel(MultipartFile file) {
        try {
            ExcelReader reader = ExcelUtil.getReader(file.getInputStream(), 0);
            reader.addHeaderAlias("工号", "teacherNo");
            reader.addHeaderAlias("姓名", "realName");
            reader.addHeaderAlias("性别", "gender");
            reader.addHeaderAlias("身份证号", "idCard");
            reader.addHeaderAlias("部门", "department");
            reader.addHeaderAlias("职称", "positionTitle");
            reader.addHeaderAlias("联系电话", "phone");
            List<AlumniTeacherArchive> list = reader.readAll(AlumniTeacherArchive.class);
            this.saveBatch(list);
        } catch (IOException e) {
            throw new RuntimeException("导入失败: " + e.getMessage());
        }
    }

    @Override
    public void exportExcel(HttpServletResponse response) {
        List<AlumniTeacherArchive> list = this.list();
        ExcelWriter writer = ExcelUtil.getWriter(true);
        writer.addHeaderAlias("teacherNo", "工号");
        writer.addHeaderAlias("realName", "姓名");
        writer.addHeaderAlias("gender", "性别");
        writer.addHeaderAlias("idCard", "身份证号");
        writer.addHeaderAlias("department", "部门");
        writer.addHeaderAlias("positionTitle", "职称");
        writer.addHeaderAlias("phone", "联系电话");
        writer.addHeaderAlias("status", "状态");
        writer.write(list, true);
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8");
        response.setHeader("Content-Disposition", "attachment;filename=teacher_archive.xlsx");
        try {
            writer.flush(response.getOutputStream(), true);
        } catch (IOException e) {
            throw new RuntimeException("导出失败");
        }
        writer.close();
    }

    @Override
    public int mergeDuplicates() {
        List<AlumniTeacherArchive> all = this.list();
        Map<String, List<Long>> groupMap = new HashMap<>();
        for (AlumniTeacherArchive a : all) {
            String key = a.getRealName() + "_" + StrUtil.nullToEmpty(a.getTeacherNo());
            groupMap.computeIfAbsent(key, k -> new ArrayList<>()).add(a.getId());
        }
        Set<Long> toDelete = new HashSet<>();
        for (List<Long> ids : groupMap.values()) {
            if (ids.size() > 1) {
                toDelete.addAll(ids.subList(1, ids.size()));
            }
        }
        if (!toDelete.isEmpty()) {
            this.removeBatchByIds(toDelete);
        }
        return toDelete.size();
    }
}
