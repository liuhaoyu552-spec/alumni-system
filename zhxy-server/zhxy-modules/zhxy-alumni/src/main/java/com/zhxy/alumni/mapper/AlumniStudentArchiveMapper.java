package com.zhxy.alumni.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zhxy.alumni.entity.AlumniStudentArchive;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface AlumniStudentArchiveMapper extends BaseMapper<AlumniStudentArchive> {
    int batchInsert(@Param("list") List<AlumniStudentArchive> list);
}
